// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title ShopRegistry
 * @dev A payment contract for educational purposes.
 * Implements shop registration, payment processing, and limit management.
 */
contract ShopRegistry is Ownable {
    //============================================================
    // State Variables (상태 변수)
    //============================================================

    /// @notice The stablecoin token address used for payments.
    IERC20 public immutable stableToken;

    /// @notice Struct for shop information: monthly limit, spent amount, and merchant wallet.
    struct Shop {
        uint256 limit;
        uint256 spent;
        address merchant;
    }

    /// @notice Mapping from shopId (bytes32) to Shop struct. The core data structure for state storage.
    mapping(bytes32 => Shop) private shops;

    /// @notice Event for payment receipts, used for front-end toast notifications.
    event Receipt(address indexed payer, bytes32 indexed shopId, uint256 amount);


    //============================================================
    // Constructor (생성자)
    //============================================================

    /**
     * @notice Sets the stablecoin contract address upon deployment.
     * @param stableToken_ The address of the ERC20 stablecoin contract.
     */
    constructor(IERC20 stableToken_) Ownable(msg.sender) {
        // 슬라이드 33: stableToken 주소가 0x0이 아닌 유효한 주소인지 확인합니다.
        require(address(stableToken_) != address(0), "INVALID_TOKEN");
        stableToken = stableToken_;
    }


    //============================================================
    // Admin Functions (관리자 함수)
    //============================================================

    /**
     * @notice Registers a new shop. Can only be called by the owner.
     * @param shopId A unique identifier for the shop (e.g., ethers.id("my-shop")).
     * @param limit The payment limit for the shop.
     * @param merchant The address where the funds will be sent.
     */
    function registerShop(bytes32 shopId, uint256 limit, address merchant) external onlyOwner {
        // 슬라이드 35: 입력값이 유효한지 검증합니다.
        require(merchant != address(0), "INVALID_MERCHANT");
        
        // storage 포인터를 사용해 가스비를 절약합니다.
        Shop storage s = shops[shopId];
        require(s.merchant == address(0), "ALREADY_EXISTS");

        s.limit = limit;
        s.merchant = merchant;
        // s.spent는 자동으로 0으로 초기화됩니다.
    }

    /**
     * @notice Updates the limit for an existing shop. Can only be called by the owner.
     * @param shopId The ID of the shop to update.
     * @param newLimit The new payment limit.
     */
    function setLimit(bytes32 shopId, uint256 newLimit) external onlyOwner {
        Shop storage s = _requireShop(shopId); // 내부 함수를 호출하여 상점 존재 여부를 확인합니다.
        s.limit = newLimit;
    }


    //============================================================
    // Public/External Functions (결제 및 조회 함수)
    //============================================================

    /**
     * @notice Processes a payment from the caller (msg.sender) to the shop's merchant.
     * @dev The caller must have approved the contract to spend stablecoins on their behalf.
     * @param shopId The ID of the shop to pay.
     * @param amount The amount to pay.
     */
    function pay(bytes32 shopId, uint256 amount) external {
        // 슬라이드 36: 결제 로직
        require(amount > 0, "INVALID_AMOUNT");
        Shop storage s = _requireShop(shopId);

        uint256 newSpent = s.spent + amount;
        require(newSpent <= s.limit, "LIMIT_EXCEEDED");

        s.spent = newSpent;

        // 사용자의 지갑에서 상점 주인의 지갑으로 토큰을 전송합니다.
        // 이를 위해 사용자는 사전에 이 컨트랙트 주소에 `approve`를 해두어야 합니다.
        bool success = stableToken.transferFrom(msg.sender, s.merchant, amount);
        require(success, "TRANSFER_FAIL");

        // 결제가 성공했음을 알리는 이벤트를 발생시킵니다.
        emit Receipt(msg.sender, shopId, amount);
    }

    /**
     * @notice Retrieves information about a specific shop.
     * @param shopId The ID of the shop to query.
     * @return limit The current limit of the shop.
     * @return spent The amount spent at the shop.
     * @return merchant The merchant's address.
     */
    function getShop(bytes32 shopId) external view returns (uint256 limit, uint256 spent, address merchant) {
        // 슬라이드 36: view 함수는 상태를 변경하지 않으므로 가스비가 들지 않습니다.
        Shop storage s = _requireShop(shopId);
        return (s.limit, s.spent, s.merchant);
    }


    //============================================================
    // Internal/Private Functions (내부 함수)
    //============================================================

    /**
     * @notice A private utility function to ensure a shop exists and return it.
     * @param shopId The ID of the shop to check.
     * @return Shop storage pointer.
     */
    function _requireShop(bytes32 shopId) private view returns (Shop storage) {
        // 슬라이드 37: 내부에서만 호출되는 함수로, 코드 중복을 방지합니다.
        Shop storage s = shops[shopId];
        require(s.merchant != address(0), "SHOP_NOT_FOUND");
        return s;
    }
}