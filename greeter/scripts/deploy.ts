import { ethers } from "hardhat";
import * as fs from "fs";
import * as path from "path";

async function main() {
  console.log("Starting deployment to Sepolia testnet...");

  // Get the deployer account
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);

  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("Account balance:", ethers.formatEther(balance), "ETH");

  // Deploy StableTokenMock
  console.log("\n1. Deploying StableTokenMock...");
  const StableTokenMock = await ethers.getContractFactory("StableTokenMock");
  const stableToken = await StableTokenMock.deploy();
  await stableToken.waitForDeployment();
  const stableTokenAddress = await stableToken.getAddress();
  console.log("✓ StableTokenMock deployed to:", stableTokenAddress);

  // Deploy ShopRegistry with StableTokenMock address
  console.log("\n2. Deploying ShopRegistry...");
  const ShopRegistry = await ethers.getContractFactory("ShopRegistry");
  const shopRegistry = await ShopRegistry.deploy(stableTokenAddress);
  await shopRegistry.waitForDeployment();
  const shopRegistryAddress = await shopRegistry.getAddress();
  console.log("✓ ShopRegistry deployed to:", shopRegistryAddress);

  // Save deployment addresses
  const deploymentPath = path.join(__dirname, "..", "webapp", "lib", "contracts.json");
  fs.mkdirSync(path.dirname(deploymentPath), { recursive: true });

  // Read existing contracts.json if it exists
  let contractsData: any = {
    sepolia: {
      StableTokenMock: "0x0000000000000000000000000000000000000000",
      ShopPayment: "0x0000000000000000000000000000000000000000"
    },
    localhost: {
      StableTokenMock: "0x0000000000000000000000000000000000000000",
      ShopPayment: "0x0000000000000000000000000000000000000000"
    }
  };

  if (fs.existsSync(deploymentPath)) {
    contractsData = JSON.parse(fs.readFileSync(deploymentPath, 'utf-8'));
  }

  // Update sepolia addresses
  contractsData.sepolia = {
    StableTokenMock: stableTokenAddress,
    ShopPayment: shopRegistryAddress,
  };

  fs.writeFileSync(deploymentPath, JSON.stringify(contractsData, null, 2));

  console.log("\n✓ Deployment addresses saved to:", deploymentPath);
  console.log("\nDeployment Summary:");
  console.log("==================");
  console.log("StableTokenMock:", stableTokenAddress);
  console.log("ShopRegistry:", shopRegistryAddress);
  console.log("\nVerify contracts on Etherscan:");
  console.log(`npx hardhat verify --network sepolia ${stableTokenAddress}`);
  console.log(`npx hardhat verify --network sepolia ${shopRegistryAddress} ${stableTokenAddress}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
