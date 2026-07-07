// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract SimpleStorage {
    uint256 private number;

    // Event emitted when the stored number changes
    event NumberChanged(uint256 indexed newNumber);

    /**
     * @dev Store value in variable
     * @param _number value to store
     */
    function setNumber(uint256 _number) public {
        number = _number;
        emit NumberChanged(_number);
    }

    /**
     * @dev Return value
     * @return value of number
     */
    function getNumber() public view returns (uint256) {
        return number;
    }
}
