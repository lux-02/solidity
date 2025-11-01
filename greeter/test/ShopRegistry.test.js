// test/ShopRegistry.test.js
import assert from "node:assert/strict";
import { describe, it, beforeEach } from "node:test";
import { network } from "hardhat";
import { parseUnits, keccak256, toBytes } from "viem";

// Helper function to convert amount to wei units
const toUnit = (amount) => parseUnits(amount.toString(), 18);

describe("ShopRegistry: Payment Contract Suite", async function () {
  const { viem } = await network.connect();
  const publicClient = await viem.getPublicClient();

  // Test variables
  let owner, user, merchant;
  let stableToken, shopRegistry;

  // Test constants
  const SHOP_ID = keccak256(toBytes("coffee-shop"));
  const LIMIT = toUnit(500);
  const PAYMENT_AMOUNT = toUnit(100);

  // Deploy contracts before each test
  beforeEach(async function () {
    // Get test accounts
    [owner, user, merchant] = await viem.getWalletClients();

    // 1. Deploy StableTokenMock
    stableToken = await viem.deployContract("StableTokenMock");

    // 2. Deploy ShopRegistry with StableTokenMock address
    shopRegistry = await viem.deployContract("ShopRegistry", [stableToken.address]);
  });

  // === Deployment Tests ===
  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      const contractOwner = await shopRegistry.read.owner();
      assert.equal(contractOwner.toLowerCase(), owner.account.address.toLowerCase());
    });

    it("Should set the correct stablecoin address", async function () {
      const tokenAddress = await shopRegistry.read.stableToken();
      assert.equal(tokenAddress.toLowerCase(), stableToken.address.toLowerCase());
    });
  });

  // === Admin Functions Tests ===
  describe("Admin Functions", function () {
    it("Should allow the owner to register a new shop", async function () {
      // Register shop as owner
      await shopRegistry.write.registerShop([SHOP_ID, LIMIT, merchant.account.address]);

      // Verify shop info
      const shopInfo = await shopRegistry.read.getShop([SHOP_ID]);
      assert.equal(shopInfo[0], LIMIT); // limit
      assert.equal(shopInfo[1], 0n); // spent
      assert.equal(shopInfo[2].toLowerCase(), merchant.account.address.toLowerCase()); // merchant
    });

    it("Should prevent non-owners from registering a shop", async function () {
      // Try to register shop as non-owner (user)
      await assert.rejects(
        async () => {
          await shopRegistry.write.registerShop(
            [SHOP_ID, LIMIT, merchant.account.address],
            { account: user.account }
          );
        },
        (err) => {
          return err.message.includes("OwnableUnauthorizedAccount");
        }
      );
    });

    it("Should allow the owner to set a new limit", async function () {
      await shopRegistry.write.registerShop([SHOP_ID, LIMIT, merchant.account.address]);
      const NEW_LIMIT = toUnit(1000);

      await shopRegistry.write.setLimit([SHOP_ID, NEW_LIMIT]);
      const shopInfo = await shopRegistry.read.getShop([SHOP_ID]);
      assert.equal(shopInfo[0], NEW_LIMIT);
    });
  });

  // === Payment Flow Tests ===
  describe("Payment Flow", function () {
    beforeEach(async function () {
      // Register shop
      await shopRegistry.write.registerShop([SHOP_ID, LIMIT, merchant.account.address]);

      // Mint tokens to user
      await stableToken.write.mint([user.account.address, PAYMENT_AMOUNT]);

      // User approves shopRegistry to spend tokens
      await stableToken.write.approve(
        [shopRegistry.address, PAYMENT_AMOUNT],
        { account: user.account }
      );
    });

    it("Should allow a user to make a payment within the limit", async function () {
      // Make payment and verify Receipt event is emitted
      await viem.assertions.emit(
        shopRegistry.write.pay([SHOP_ID, PAYMENT_AMOUNT], { account: user.account }),
        shopRegistry,
        "Receipt"
      );

      // Verify merchant balance increased
      const merchantBalance = await stableToken.read.balanceOf([merchant.account.address]);
      assert.equal(merchantBalance, PAYMENT_AMOUNT);

      // Verify shop's spent amount updated
      const shopInfo = await shopRegistry.read.getShop([SHOP_ID]);
      assert.equal(shopInfo[1], PAYMENT_AMOUNT); // spent
    });

    it("Should revert the transaction if the payment exceeds the limit", async function () {
      const amountOverLimit = LIMIT + toUnit(1);

      // Mint additional tokens and approve
      await stableToken.write.mint([user.account.address, amountOverLimit]);
      await stableToken.write.approve(
        [shopRegistry.address, amountOverLimit],
        { account: user.account }
      );

      // Attempt payment over limit
      await assert.rejects(
        async () => {
          await shopRegistry.write.pay(
            [SHOP_ID, amountOverLimit],
            { account: user.account }
          );
        },
        (err) => {
          return err.message.includes("LIMIT_EXCEEDED");
        }
      );
    });

    it("Should revert if the user has not approved the contract", async function () {
      // Mint tokens to owner but don't approve
      await stableToken.write.mint([owner.account.address, PAYMENT_AMOUNT]);

      // Attempt payment without approval
      await assert.rejects(
        async () => {
          await shopRegistry.write.pay(
            [SHOP_ID, PAYMENT_AMOUNT],
            { account: owner.account }
          );
        },
        (err) => {
          return err.message.includes("insufficient allowance") ||
                 err.message.includes("ERC20InsufficientAllowance");
        }
      );
    });
  });
});
