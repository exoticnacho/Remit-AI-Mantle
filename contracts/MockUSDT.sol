// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract MockUSDT is ERC20 {
    constructor() ERC20("Mock USDT", "mUSDT") {
        _mint(msg.sender, 1_000_000 * 10**18);
    }

    // Faucet for public demo
    function faucet() external {
        _mint(msg.sender, 1_000 * 10**18);
    }
}
