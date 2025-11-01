// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/**
 * @title StableTokenMock
 * @dev Mock contract for a stablecoin (ERC20) for testing purposes.
 */
contract StableTokenMock is ERC20 {
    constructor() ERC20("Stable Mock USD", "sUSD") {}

    function mint(address to, uint256 amount) external {
        _mint(to, amount);
    }
}