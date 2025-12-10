import { ethers } from "hardhat";

async function main() {
  console.log("Deploying FunnyNum contract...");

  const [deployer] = await ethers.getSigners();
  console.log("Deploying with account:", deployer.address);

  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("Account balance:", ethers.formatEther(balance), "ETH");

  const FunnyNum = await ethers.getContractFactory("FunnyNum");
  const funnyNum = await FunnyNum.deploy();

  await funnyNum.waitForDeployment();

  const address = await funnyNum.getAddress();
  console.log("FunnyNum deployed to:", address);

  console.log("\n--- Deployment Info ---");
  console.log("Contract Address:", address);
  console.log("Network: Sepolia");
  console.log("Explorer: https://sepolia.etherscan.io/address/" + address);
  
  console.log("\n--- Next Steps ---");
  console.log("1. Update frontend/.env with CONTRACT_ADDRESS=" + address);
  console.log("2. Verify contract: npx hardhat verify --network sepolia " + address);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

