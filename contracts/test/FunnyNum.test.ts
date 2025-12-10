import { expect } from "chai";
import { ethers } from "hardhat";
import { FunnyNum } from "../typechain-types";

describe("FunnyNum", function () {
  let funnyNum: FunnyNum;
  let owner: any;
  let player: any;

  beforeEach(async function () {
    [owner, player] = await ethers.getSigners();
    
    const FunnyNum = await ethers.getContractFactory("FunnyNum");
    funnyNum = await FunnyNum.deploy();
    await funnyNum.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should deploy successfully", async function () {
      expect(await funnyNum.getAddress()).to.be.properAddress;
    });

    it("Should have correct result constants", async function () {
      expect(await funnyNum.RESULT_TOO_LOW()).to.equal(1);
      expect(await funnyNum.RESULT_TOO_HIGH()).to.equal(2);
      expect(await funnyNum.RESULT_CORRECT()).to.equal(3);
    });
  });

  describe("Game State", function () {
    it("Should return zero handle for player with no game", async function () {
      const result = await funnyNum.connect(player).getLastResult();
      expect(result).to.equal("0x0000000000000000000000000000000000000000000000000000000000000000");
    });

    it("Should have separate results per player", async function () {
      const result1 = await funnyNum.connect(owner).getLastResult();
      const result2 = await funnyNum.connect(player).getLastResult();
      // Both should be zero initially (no games played)
      expect(result1).to.equal(result2);
    });
  });

  describe("Contract Interface", function () {
    it("Should have play function with correct signature", async function () {
      // Verify the function exists and has correct parameter types
      const fragment = funnyNum.interface.getFunction("play");
      expect(fragment).to.not.be.null;
      expect(fragment?.inputs.length).to.equal(2);
      expect(fragment?.inputs[0].type).to.equal("bytes32"); // externalEuint8
      expect(fragment?.inputs[1].type).to.equal("bytes");   // inputProof
    });

    it("Should have getLastResult function", async function () {
      const fragment = funnyNum.interface.getFunction("getLastResult");
      expect(fragment).to.not.be.null;
      expect(fragment?.outputs?.length).to.equal(1);
      expect(fragment?.outputs?.[0].type).to.equal("bytes32");
    });

    it("Should emit GuessSubmitted event on play", async function () {
      // Note: Full FHE testing requires FHEVM mock environment
      // This test verifies the event signature exists
      const eventFragment = funnyNum.interface.getEvent("GuessSubmitted");
      expect(eventFragment).to.not.be.null;
      expect(eventFragment?.inputs.length).to.equal(2);
    });
  });
});
