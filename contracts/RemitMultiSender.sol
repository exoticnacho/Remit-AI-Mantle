// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract RemitMultiSender is ReentrancyGuard {
    using SafeERC20 for IERC20;

    event MultiPaymentExecuted(
        address indexed sender,
        uint256 totalRecipients,
        uint256 totalNativeSent,
        uint256 totalERC20Sent
    );

    function multiPay(
        address[] calldata recipients,
        address[] calldata tokens,
        uint256[] calldata amounts
    ) external payable nonReentrant {

        uint256 length = recipients.length;
        require(
            length == tokens.length && length == amounts.length,
            "Array length mismatch"
        );

        uint256 totalNative;
        uint256 totalERC20Sent;

        // 1️⃣ Validation + ERC20 transfers
        for (uint256 i = 0; i < length; i++) {
            require(recipients[i] != address(0), "Invalid recipient");
            require(amounts[i] > 0, "Amount must be > 0");

            if (tokens[i] == address(0)) {
                totalNative += amounts[i];
            } else {
                totalERC20Sent += amounts[i];
                IERC20(tokens[i]).safeTransferFrom(
                    msg.sender,
                    recipients[i],
                    amounts[i]
                );
            }
        }

        // 2️⃣ Validate native amount
        require(msg.value == totalNative, "Incorrect native value");

        // 3️⃣ Send native (safe call)
        for (uint256 i = 0; i < length; i++) {
            if (tokens[i] == address(0)) {
                (bool sent, ) = recipients[i].call{value: amounts[i]}("");
                require(sent, "ETH transfer failed");
            }
        }

        emit MultiPaymentExecuted(
            msg.sender,
            length,
            totalNative,
            totalERC20Sent
        );
    }
}
