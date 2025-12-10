// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {FHE, euint8, ebool, externalEuint8} from "@fhevm/solidity/lib/FHE.sol";
import {ZamaEthereumConfig} from "@fhevm/solidity/config/ZamaConfig.sol";

/**
 * @title FunnyNum
 * @notice FHE-powered number guessing game
 * @dev User picks a number, system generates encrypted random, compare on-chain
 * 
 * Flow:
 * 1. User selects a number (1-100) and encrypts it
 * 2. User submits encrypted guess -> contract generates random + compares
 * 3. User decrypts result via userDecrypt (requires signature)
 */
contract FunnyNum is ZamaEthereumConfig {
    
    // Result encoding: 1=too low, 2=too high, 3=correct
    uint8 public constant RESULT_TOO_LOW = 1;
    uint8 public constant RESULT_TOO_HIGH = 2;
    uint8 public constant RESULT_CORRECT = 3;
    
    // Store last result for each player
    mapping(address => euint8) private lastResults;
    
    event GuessSubmitted(address indexed player, bytes32 resultHandle);
    
    /**
     * @notice Submit a guess and get result in one transaction
     * @param encryptedGuess The encrypted guess from user (1-100)
     * @param inputProof Proof for the encrypted input
     * @dev Generates random number, compares, returns encrypted result
     */
    function play(externalEuint8 encryptedGuess, bytes calldata inputProof) external {
        // 1. Convert user's encrypted guess
        euint8 playerGuess = FHE.fromExternal(encryptedGuess, inputProof);
        
        // 2. Generate encrypted random number 1-100
        // randEuint8() returns 0-255, then mod 100 to get 0-99, then add 1 for 1-100
        euint8 randomNum = FHE.randEuint8();
        euint8 modResult = FHE.rem(randomNum, 100);  // 0-99
        euint8 targetNumber = FHE.add(modResult, FHE.asEuint8(1));  // 1-100
        
        // 3. Compare encrypted values
        ebool isEqual = FHE.eq(playerGuess, targetNumber);
        ebool isGreater = FHE.gt(playerGuess, targetNumber);
        
        // 4. Encode result: 1=too low, 2=too high, 3=correct
        euint8 tooLow = FHE.asEuint8(RESULT_TOO_LOW);
        euint8 tooHigh = FHE.asEuint8(RESULT_TOO_HIGH);
        euint8 correct = FHE.asEuint8(RESULT_CORRECT);
        
        euint8 highOrLow = FHE.select(isGreater, tooHigh, tooLow);
        euint8 result = FHE.select(isEqual, correct, highOrLow);
        
        // 5. Allow user to decrypt (required for userDecrypt)
        FHE.allow(result, msg.sender);
        // Allow contract to access
        FHE.allowThis(result);
        
        // 6. Store result
        lastResults[msg.sender] = result;
        
        emit GuessSubmitted(msg.sender, euint8.unwrap(result));
    }
    
    /**
     * @notice Get the encrypted result handle for decryption
     * @return The encrypted result as bytes32 handle
     */
    function getLastResult() external view returns (bytes32) {
        return euint8.unwrap(lastResults[msg.sender]);
    }
}
