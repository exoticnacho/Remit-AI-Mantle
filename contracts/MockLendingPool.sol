// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

contract MockLendingPool {
    using SafeERC20 for IERC20;

    // token → user → balance inside Aave
    mapping(address => mapping(address => uint256)) public aaveBalances;

    event Deposited(address indexed token, address indexed user, uint256 amount);
    event Withdrawn(address indexed token, address indexed user, uint256 amount);

    // You can set mock yield manually
    mapping(address => mapping(address => uint256)) public mockYield; 
    // token → user → yield amount

    // -------------------------------------
    // Mimic Aave deposit
    // -------------------------------------
    function deposit(address asset, uint256 amount, address onBehalfOf, uint16) external {
        require(amount > 0, "Invalid deposit");

        IERC20(asset).safeTransferFrom(msg.sender, address(this), amount);

        aaveBalances[asset][onBehalfOf] += amount;

        emit Deposited(asset, onBehalfOf, amount);
    }

    // -------------------------------------
    // Mimic Aave withdraw (+optional mock yield)
    // -------------------------------------
    function withdraw(address asset, uint256 amount, address to) external returns (uint256) {
        uint256 userBalance = aaveBalances[asset][msg.sender];
        require(userBalance >= amount, "Insufficient balance in pool");

        aaveBalances[asset][msg.sender] -= amount;

        uint256 totalReturn = amount + mockYield[asset][msg.sender];
        mockYield[asset][msg.sender] = 0; // reset mock yield

        IERC20(asset).safeTransfer(to, totalReturn);

        emit Withdrawn(asset, msg.sender, totalReturn);

        return totalReturn;
    }

    // -------------------------------------
    // Allow test yield injection
    // -------------------------------------
    function addMockYield(address asset, address user, uint256 amount) external {
        mockYield[asset][user] += amount;
    }
}
