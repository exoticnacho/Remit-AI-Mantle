// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

interface IAaveLendingPool {
    function deposit(
        address asset,
        uint256 amount,
        address onBehalfOf,
        uint16 referralCode
    ) external;

    function withdraw(
        address asset,
        uint256 amount,
        address to
    ) external returns (uint256);
}

contract RemitEnterprisePool is Ownable, ReentrancyGuard {
    using SafeERC20 for IERC20;

    IAaveLendingPool public lendingPool;

    // token → allowed
    mapping(address => bool) public tokenWhitelist;

    struct CompanyPool {
        mapping(address => uint256) deposits;     // token → deposited amount
        mapping(address => uint256) yieldEarned;  // token → mock yield
        bool exists;
    }

    // company → pool
    mapping(address => CompanyPool) public companyPools;

    // ---------------------------
    // EVENTS
    // ---------------------------
    event CompanyRegistered(address indexed company);
    event Deposited(address indexed company, address token, uint256 amount);
    event Withdrawn(address indexed company, address token, uint256 amount);
    event YieldUpdated(address indexed company, address token, uint256 yieldAmount);
    event PayrollExecuted(address indexed company, uint256 totalRecipients);

    event PayrollDetail(
        address indexed company,
        address indexed token,
        address recipient,
        uint256 amount,
        uint256 timestamp
    );

    event PayrollMultiDetail(
        address indexed company,
        address indexed token,
        address[] recipients,
        uint256[] amounts,
        uint256 timestamp
    );

    constructor(address _lendingPool) Ownable(msg.sender) {
        lendingPool = IAaveLendingPool(_lendingPool);
    }

    // ---------------------------
    // MODIFIERS
    // ---------------------------
    modifier onlyCompany() {
        require(companyPools[msg.sender].exists, "Not registered company");
        _;
    }

    modifier onlyWhitelisted(address token) {
        require(tokenWhitelist[token], "Token not whitelisted");
        _;
    }

    // ---------------------------
    // ADMIN
    // ---------------------------
    function setTokenWhitelist(address token, bool allowed) external onlyOwner {
        tokenWhitelist[token] = allowed;
    }

    // ---------------------------
    // COMPANY REGISTRATION
    // ---------------------------
    function registerCompany() external {
        require(!companyPools[msg.sender].exists, "Already registered");
        companyPools[msg.sender].exists = true;
        emit CompanyRegistered(msg.sender);
    }

    // ---------------------------
    // DEPOSIT (MOCK AAVE)
    // ---------------------------
    function deposit(
        address token,
        uint256 amount
    )
        external
        onlyCompany
        onlyWhitelisted(token)
        nonReentrant
    {
        require(amount > 0, "Invalid amount");

        IERC20(token).safeTransferFrom(msg.sender, address(this), amount);
        IERC20(token).approve(address(lendingPool), amount);

        lendingPool.deposit(token, amount, address(this), 0);

        companyPools[msg.sender].deposits[token] += amount;

        emit Deposited(msg.sender, token, amount);
    }

    // ---------------------------
    // WITHDRAW
    // ---------------------------
    function withdraw(
        address token,
        uint256 amount
    )
        external
        onlyCompany
        onlyWhitelisted(token)
        nonReentrant
    {
        require(amount > 0, "Invalid amount");

        CompanyPool storage pool = companyPools[msg.sender];
        require(pool.deposits[token] >= amount, "Insufficient balance");

        pool.deposits[token] -= amount;

        uint256 withdrawn = lendingPool.withdraw(token, amount, address(this));
        require(withdrawn >= amount, "Withdraw failed");

        IERC20(token).safeTransfer(msg.sender, withdrawn);

        emit Withdrawn(msg.sender, token, withdrawn);
    }

    // ---------------------------
    // MOCK YIELD (ADMIN)
    // ---------------------------
    function getYield(address company, address token) public view returns (uint256) {
        return companyPools[company].yieldEarned[token];
    }

    function recordYield(
        address company,
        address token,
        uint256 yieldAmount
    ) external onlyOwner {
        require(companyPools[company].exists, "Invalid company");
        companyPools[company].yieldEarned[token] += yieldAmount;
        emit YieldUpdated(company, token, yieldAmount);
    }

    // ---------------------------
    // READ-ONLY GETTERS
    // ---------------------------
    function getDeposit(
        address company,
        address token
    ) external view returns (uint256) {
        return companyPools[company].deposits[token];
    }

    function getCompanyBalance(
        address company,
        address token
    ) external view returns (uint256 depositAmount, uint256 yieldAmount) {
        CompanyPool storage pool = companyPools[company];
        depositAmount = pool.deposits[token];
        yieldAmount = pool.yieldEarned[token];
    }

    function getCompanyTotalBalance(
        address company,
        address token
    ) external view returns (uint256) {
        CompanyPool storage pool = companyPools[company];
        return pool.deposits[token] + pool.yieldEarned[token];
    }

    // ---------------------------
    // PAYROLL (SINGLE TOKEN)
    // ---------------------------
    function executePayroll(
        address token,
        address[] calldata recipients,
        uint256[] calldata amounts
    )
        external
        onlyCompany
        onlyWhitelisted(token)
        nonReentrant
    {
        require(recipients.length == amounts.length, "Length mismatch");

        CompanyPool storage pool = companyPools[msg.sender];

        uint256 totalNeeded;
        for (uint256 i = 0; i < amounts.length; i++) {
            require(recipients[i] != address(0), "Invalid recipient");
            require(amounts[i] > 0, "Amount must be > 0");
            totalNeeded += amounts[i];
        }

        uint256 totalBalance =
            pool.deposits[token] + pool.yieldEarned[token];
        require(totalBalance >= totalNeeded, "Insufficient pool balance");

        uint256 yieldAvailable = pool.yieldEarned[token];
        if (yieldAvailable >= totalNeeded) {
            pool.yieldEarned[token] -= totalNeeded;
        } else {
            uint256 remaining = totalNeeded - yieldAvailable;
            pool.yieldEarned[token] = 0;
            pool.deposits[token] -= remaining;

            uint256 withdrawn =
                lendingPool.withdraw(token, remaining, address(this));
            require(withdrawn >= remaining, "Withdraw failed");
        }

        for (uint256 i = 0; i < recipients.length; i++) {
            IERC20(token).safeTransfer(recipients[i], amounts[i]);
            emit PayrollDetail(
                msg.sender,
                token,
                recipients[i],
                amounts[i],
                block.timestamp
            );
        }

        emit PayrollExecuted(msg.sender, recipients.length);
    }

    // ---------------------------
    // PAYROLL (MULTI TOKEN)
    // ---------------------------
    function executePayrollMulti(
        address[] calldata tokens,
        address[][] calldata recipients,
        uint256[][] calldata amounts
    )
        external
        onlyCompany
        nonReentrant
    {
        require(
            tokens.length == recipients.length &&
            tokens.length == amounts.length,
            "Length mismatch"
        );

        CompanyPool storage pool = companyPools[msg.sender];

        for (uint256 t = 0; t < tokens.length; t++) {
            address token = tokens[t];
            require(tokenWhitelist[token], "Token not whitelisted");

            address[] calldata recs = recipients[t];
            uint256[] calldata amts = amounts[t];
            require(recs.length == amts.length, "Recipients/amounts mismatch");

            uint256 totalNeeded;
            for (uint256 i = 0; i < amts.length; i++) {
                require(recs[i] != address(0), "Invalid recipient");
                require(amts[i] > 0, "Amount must be > 0");
                totalNeeded += amts[i];
            }

            uint256 totalBalance =
                pool.deposits[token] + pool.yieldEarned[token];
            require(totalBalance >= totalNeeded, "Insufficient pool balance");

            uint256 yieldAvailable = pool.yieldEarned[token];
            if (yieldAvailable >= totalNeeded) {
                pool.yieldEarned[token] -= totalNeeded;
            } else {
                uint256 remaining = totalNeeded - yieldAvailable;
                pool.yieldEarned[token] = 0;
                pool.deposits[token] -= remaining;

                uint256 withdrawn =
                    lendingPool.withdraw(token, remaining, address(this));
                require(withdrawn >= remaining, "Withdraw failed");
            }

            for (uint256 i = 0; i < recs.length; i++) {
                IERC20(token).safeTransfer(recs[i], amts[i]);
            }

            emit PayrollMultiDetail(
                msg.sender,
                token,
                recs,
                amts,
                block.timestamp
            );

            emit PayrollExecuted(msg.sender, recs.length);
        }
    }
}
