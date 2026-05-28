// script.js

// Utility functions for payment processing
function generateOrderId() {
    return 'ORD' + Date.now() + Math.random().toString(36).substr(2, 5);
}

function generateTransactionId() {
    return 'TXN' + Date.now() + Math.random().toString(36).substr(2, 5);
}

function getWalletBalance() {
    const walletData = JSON.parse(localStorage.getItem('walletData')) || { balance: 0 };
    return walletData.balance;
}

function updateWalletBalance(amount) {
    let walletData = JSON.parse(localStorage.getItem('walletData')) || { balance: 0, transactions: [] };
    walletData.balance += amount;
    walletData.transactions.unshift({
        id: generateTransactionId(),
        type: amount > 0 ? 'credit' : 'debit',
        amount: Math.abs(amount),
        date: new Date().toISOString(),
        description: amount > 0 ? 'Added to wallet' : 'Purchase payment'
    });
    localStorage.setItem('walletData', JSON.stringify(walletData));
}

function showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.innerHTML = `
        <div class="error-content">
            <i class="fas fa-exclamation-circle"></i>
            <p>${message}</p>
        </div>
    `;
    document.body.appendChild(errorDiv);
    setTimeout(() => errorDiv.remove(), 3000);
}

function clearCart() {
    cart = [];
    updateCartCount();
    localStorage.setItem('cart', JSON.stringify(cart));
}

function showOrderSuccess() {
    const mainContent = document.querySelector('.main-content');
    const orderId = generateOrderId();
    const transactionId = generateTransactionId();
    const successSection = document.createElement('div');
    successSection.className = 'order-success';
    successSection.innerHTML = `
        <div class="success-header">
            <button class="back-to-products"><i class="fas fa-arrow-left"></i></button>
            <h2>Order Placed Successfully!</h2>
        </div>
        <div class="success-content">
        <div class="success-icon">
            <i class="fas fa-check-circle"></i>
        </div>
        <p>Your order has been confirmed and will be delivered soon.</p>
        <div class="order-details">
            <p>Order ID: ${orderId}</p>
            <p>Transaction ID: ${transactionId}</p>
            <p>Amount: ${document.querySelector('.total-price').textContent}</p>
            <p>Payment Method: Cash on Delivery</p>
            <p>Date: ${new Date().toLocaleDateString()}</p>
        </div>
        </div>
    `;
    mainContent.innerHTML = '';
    mainContent.appendChild(successSection);

    // Get default address from userData.addresses
    let shippingAddress = 'No Address Found';
    if (userData.addresses && userData.addresses.length > 0) {
        const defaultAddr = userData.addresses.find(addr => addr.isDefault) || userData.addresses[0];
        shippingAddress = `${defaultAddr.address}, ${defaultAddr.city}, ${defaultAddr.state} ${defaultAddr.pincode}`;
    }

    // Save order to local storage
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const newOrder = {
        id: orderId,
        transactionId: transactionId,
        userId: currentUser ? (currentUser.userId || currentUser.mobile) : 'Guest',
        userName: currentUser ? currentUser.userName : 'Guest',
        items: cart.map(item => ({
            name: item.name,
            price: item.price,
            quantity: item.quantity
        })),
        total: parseFloat(totalAmount.replace(/[^0-9.-]+/g,"")),
        date: new Date().toISOString(),
        time: new Date().toLocaleTimeString(),
        status: 'Processing',
        paymentMethod: 'Cash on Delivery',
        shippingAddress: shippingAddress,
        trackingNumber: null
    };
    orders.unshift(newOrder);
    localStorage.setItem('orders', JSON.stringify(orders));

    // Add event listener to back arrow button
    const backBtn = successSection.querySelector('.back-to-products');
    if (backBtn) {
        backBtn.onclick = function() {
            hideAllSections();
            document.querySelector('.products-grid').style.display = 'grid';
            document.querySelector('.dashboard-content').style.display = 'block';
            document.querySelectorAll('.nav-item').forEach(item => {
                item.classList.remove('active');
            });
            document.querySelector('.nav-item[data-section="dashboard"]').classList.add('active');
            clearCart();
        };
    }
}

function resetHomePage() {
    handleBackNavigation();
    clearCart();
}

// Add this function to handle back navigation
function handleBackNavigation() {
    // Reset all sections
    hideAllSections();
    
    // Show the default home content
    document.querySelector('.products-grid').style.display = 'grid';
    document.querySelector('.dashboard-content').style.display = 'block';
    
    // Reset navigation styling
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    document.querySelector('.nav-item[data-section="dashboard"]').classList.add('active');
}

// Modify the back button event listeners to use this function
document.querySelectorAll('.back-to-products').forEach(button => {
    button.addEventListener('click', handleBackNavigation);
});

// Utility to hide all content sections
function hideAllSections() {
    const sections = [
        '.products-grid',
        '.dashboard-content',
        '.profile-content',
        '.order-management-content',
        '.address-content',
        '.wallet-content',
        '.support-content',
        '.wallet-modal'
    ];
    
    sections.forEach(selector => {
        const element = document.querySelector(selector);
        if (element) {
            element.style.display = 'none';
        }
    });
    
    // Ensure header remains accessible
    const header = document.querySelector('.header');
    if (header) {
        header.style.pointerEvents = 'auto';
        header.style.zIndex = '1000';
    }
}

// Track current section
let currentSection = 'dashboard';

function navigateToSection(section) {
    hideAllSections();
    currentSection = section;
    
    // Show the selected section
    document.querySelector(`.${section}-content`).style.display = 'block';
    
    // Update navigation styling
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    document.querySelector(`.nav-item[data-section="${section}"]`).classList.add('active');
}

// Utility to close modals
function closeModals() {
    document.querySelector('.cart-modal').style.display = 'none';
    document.querySelector('.menu-modal').style.display = 'none';
}

// Sample user data (replace with your real data source as needed)
const userData = {
    totalOrders: 5,
    totalPurchases: 1250.50,
    currentBalance: 0.00,
    profile: {
        username: localStorage.getItem('currentUser') ? JSON.parse(localStorage.getItem('currentUser')).userName : "Guest",
        age: localStorage.getItem('currentUser') ? JSON.parse(localStorage.getItem('currentUser')).userAge : "",
        email: "",
        phone: localStorage.getItem('currentUser') ? JSON.parse(localStorage.getItem('currentUser')).mobile : ""
    },
    addresses: []
};

const products = {
    'men-clothes': [
        { name: "T-Shirt", price: 929.99, image: 'https://i.pinimg.com/originals/1b/19/41/1b1941c4049995b37eb529c3cf8bc5e3.jpg' },
        { name: "Jeans", price: 949.99, image: 'https://th.bing.com/th/id/OIP.rp_W9iZYHEfgbATcPRDn9wHaHa?rs=1&pid=ImgDetMain' },
        { name: "Jacket", price: 979.99, image: 'https://images-na.ssl-images-amazon.com/images/I/71xAu2L6JML._AC_UL1471_.jpg' },
        { name: "Shirt", price: 929.99, image: 'https://i5.walmartimages.com/asr/96eaf332-3851-44b9-8c07-d386495ab0a2_1.bb40bf39fb6ab1fa0406f33c040d07d5.jpeg' },
        { name: "Cargo pant", price: 469.99, image: 'https://i.pinimg.com/originals/14/a1/15/14a1155964f93bbe11dee22ebf7b29b8.jpg' },
        { name: "Lower", price: 779.99, image: 'https://5.imimg.com/data5/SELLER/Default/2020/10/YR/SL/LN/38717841/men-stylish-lower-500x500.jpg' },
        { name: "Coat", price: 269.99, image: 'https://images-na.ssl-images-amazon.com/images/I/61QnUU0k4dL._AC_UL1500_.jpg' },
        { name: "Kurta set", price: 489.99, image: 'https://th.bing.com/th/id/OIP.HyLVloLgX3g28AJwQk2PrQAAAA?w=394&h=900&rs=1&pid=ImgDetMain' },
        { name: "Shorts", price: 879.99, image: 'https://i5.walmartimages.com/asr/b2fdf73a-4594-4902-9b0d-1a5114d923a4.9e96017fc8990f2a03dfe6d196e5c19d.jpeg?odnWidth=1000&odnHeight=1000&odnBg=ffffff' },
        { name: "White-Shirt", price: 279.99, image: 'https://th.bing.com/th/id/OIP.P7xNC6hVsVa9WDB_Y-2RHQAAAA?rs=1&pid=ImgDetMain' },
        { name: "Black-tie", price: 479.99, image: 'https://i.pinimg.com/originals/7c/21/8b/7c218b9c23be0ed6a206802c77548cda.jpg' },
        { name: "Men's formal-pant", price: 779.99, image: 'https://img2.exportersindia.com/product_images/bc-full/2018/9/4698224/formal-pant-1536310577-4273942.jpeg' },
        { name: "Men's  floralT-Shirt", price: 279.99, image: 'https://th.bing.com/th/id/OIP.SqzBFHtONMcty-i3U0RxFQHaKD?rs=1&pid=ImgDetMain' },
        { name: "Men's denim-jacket", price: 489.99, image: 'https://images-na.ssl-images-amazon.com/images/I/71ltVJH47%2BL._AC_UL1335_.jpg' },
        { name: "Men's hoodies", price: 789.99, image: 'https://imgix.bustle.com/inverse/5b/1c/bd/f9/1cae/4d45/94db/b35c7f85411d/screen-shot-2019-10-07-at-84733-pmpng.png?w=768&h=890&fit=crop&crop=faces&auto=format%2Ccompress&q=50&dpr=2' },
        { name: "Men's Sweater", price: 289.99, image: 'https://th.bing.com/th/id/OIP.G5FJvKOjKN1MxMRta6kRMAHaHa?rs=1&pid=ImgDetMain' },
    
    ],
    'women-clothes': [
        { name: "Women's Dress", price: 439.99, image: 'https://i5.walmartimages.com/asr/4b77340c-67ca-45cd-9802-14d2b9d07d5e_2.380f58287f85cb218164b853286d7cd4.jpeg'}, 
        { name: "Women's Blouse", price: 434.99, image: 'https://image.hm.com/assets/hm/25/50/2550719d001627c1f816734f3c69d7fe8d299bea.jpg?imwidth=1260' },
        { name: "Women's Skirt", price: 259.99, image: 'https://i5.walmartimages.com/asr/b661e520-8ef0-4ff7-ba5e-bcf2c9e15cdf.62065d5b5b045da7b74a3c75e5da5d8e.jpeg' },
        { name: "Women's T-Shirt", price: 729.99, image: 'https://i5.walmartimages.com/asr/9860d0c0-d734-4eb8-b500-2e1d242e43dc.f19714e6668f2ae4ea10427c237f9d69.jpeg' },
        { name: "Women's Jeans", price: 499.99, image: 'https://tse4.mm.bing.net/th?id=OIP.ygX9iiAg_NkPk_nMfg1hIwHaJ4&pid=Api&P=0&h=180' },
        { name: "Women's Jacket", price: 794.99, image: 'https://tse1.mm.bing.net/th?id=OIP.KnTwYWN4Y1uQ4tzQVwdXSQHaHa&pid=Api&P=0&h=180' },
        { name: "Women's T-Shirt", price: 929.99, image: 'https://tse3.mm.bing.net/th?id=OIP.3mKqithdQRsJx46HJJTD3AHaDt&pid=Api&P=0&h=180' },
        { name: "Women's Jeans", price: 489.99, image: 'https://i5.walmartimages.com/seo/AMILIEe-Women-Jeans-Streight-Wide-Leg-Mid-Waist-Loose-Baggy-Denim-Pants-Long-Jeans_3e529179-c5ed-4144-978a-9084beeef3f9.c64112f6c95bf9db1fcce6a49a4154f3.jpeg' },
        { name: "Women's Jacket", price: 769.99, image: 'https://tse1.mm.bing.net/th?id=OIP.pLMK65MLMhOMb-VQKIvm3QAAAA&pid=Api&P=0&h=180' },
        { name: "Women's T-Shirt", price: 289.99, image: 'https://cdn.shopify.com/s/files/1/0251/0379/4256/products/10041251_front_2000x.jpg?v=1677552403' },
        { name: "Women's Jeans", price: 479.99, image: 'https://i.pinimg.com/originals/78/a0/55/78a055cfcae3695d241488cc3fba113a.jpg' },
        { name: "Women's Jacket", price: 749.99, image: 'https://tse4.mm.bing.net/th?id=OIP.q4fRhqRjXh2bitxdT-9bGgHaJQ&pid=Api&P=0&h=180' },
        { name: "Women's T-Shirt", price: 259.99, image: 'https://static.nike.com/a/images/t_PDP_1728_v1/f_auto,q_auto:eco/050c6272-25bc-402c-a271-c6c03d7d3f24/sportswear-t-shirt-qdHvz2.png' },
        { name: "Women's Jeans", price: 469.99, image: 'https://fashionista.com/.image/t_share/MTM1MDI2MTUyNzgyNzQzNTYy/ed-pickjpg.jpg' },
        { name: "Women's Jacket", price: 797.99, image: 'https://assets.myntassets.com/h_200,w_200,c_fill,g_auto/h_1440,q_100,w_1080/v1/assets/images/18138602/2022/10/12/d369f13d-4633-433a-864f-857398876c1b1665580018606-DressBerry-Women-Jackets-1701665580017848-1.jpg' },
        { name: "Women's T-Shirt", price: 269.99, image: 'https://tse4.mm.bing.net/th?id=OIP.6z8E-DrmCyUyMTD3xw0FkgHaFj&pid=Api&P=0&h=180' },
        { name: "Women's Jeans", price: 749.99, image: 'https://tse4.mm.bing.net/th?id=OIP.UJLLMVqU97xtPQQVgKA9HgAAAA&pid=Api&P=0&h=180' },
        { name: "Women's Jacket", price: 679.99, image: 'https://content.backcountry.com/images/items/900/PAT/PATZA1D/FRETEA.jpg' },
        { name: "Women's T-Shirt", price: 629.99, image: 'https://tse2.mm.bing.net/th?id=OIP.tPewZOTaqHW5BS14mJizaAHaJQ&pid=Api&P=0&h=180' },
        { name: "Women's Jeans", price: 479.99, image: 'https://lsco.scene7.com/is/image/lsco/196270212-front-pdp-lse?fmt=jpeg&qlt=70&resMode=bisharp&fit=crop,0&op_usm=1.25,0.6,8&wid=2000&hei=1800' },
        { name: "Women's Jacket", price: 779.99, image: 'https://content.backcountry.com/images/items/1200/TNF/TNFZBP9/TNBLWIGISNMOPR_D1.jpg' },
        { name: "Women's T-Shirt", price: 629.99, image: 'https://tse2.mm.bing.net/th?id=OIP.jp2egOtcW2C_BzS872RamAHaJ4&pid=Api&P=0&h=180' },
        { name: "Women's Jeans", price: 479.99, image: 'https://i.pinimg.com/originals/ea/40/17/ea40176b282a12edb4291778d367dd38.jpg' },
        { name: "Women's Jacket", price: 769.99, image: 'https://tse4.mm.bing.net/th?id=OIP.h9GNegTKhVRcAiaMNDegyAHaLH&pid=Api&P=0&h=180' }      
    ],
    'men-footwear': [
        { name: "Men's Sneakers", price: 659.99, image: 'https://witcdn.klaudiofashion.com/different-colors-lacing-men-sneakers-white-sneakers-klaudio-fashion-wa-4228-13540-40-O.jpg' },
        { name: "Men's Boots", price: 859.99, image: 'https://tse1.mm.bing.net/th?id=OIP.EjUDtDfQbvfcCd3u2IKGhQHaEK&pid=Api&P=0&h=180' },
        { name: "Men's Sandals", price: 349.99, image: 'https://tse1.mm.bing.net/th?id=OIP.YQnyDZ5e-pLQUUoTvv-R6wHaEv&pid=Api&P=0&h=180' },
        { name: "Men's Sneakers", price: 559.99, image: 'https://tse1.mm.bing.net/th?id=OIP.JoBqbptYBSjUhhAZfIU10wHaHa&pid=Api&P=0&h=180' },
        { name: "Men's Boots", price: 859.99, image: 'https://tse1.mm.bing.net/th?id=OIP.NwphwoSwKAHaVITlBrfzVQHaHa&pid=Api&P=0&h=180' },
        { name: "Men's Sandals", price: 349.99, image: 'https://tse2.mm.bing.net/th?id=OIP.QxLK4axZ_omE-Mr4i2v_7gHaHa&pid=Api&P=0&h=180' },
        { name: "Men's Sneakers", price: 559.99, image: 'https://tse1.mm.bing.net/th?id=OIP.HSR_uXPZxa2jyUxUvn-ySwHaD4&pid=Api&P=0&h=180' },
        { name: "Men's Boots", price: 869.99, image: 'https://tse1.mm.bing.net/th?id=OIP.FhTL1yJ0D7g0vfKSBrscmgAAAA&pid=Api&P=0&h=180' },
        { name: "Men's Sandals", price: 639.99, image: 'https://tse2.mm.bing.net/th?id=OIP.gR25DEPYKaK1K7Vd4GdSWQHaEy&pid=Api&P=0&h=180' },
        { name: "Men's Sneakers", price: 659.99, image: 'https://sneakerbardetroit.com/wp-content/uploads/2015/07/nike-what-the-kobe-8.jpg' },
        { name: "Men's Boots", price: 789.99, image: 'https://img.freepik.com/premium-vector/vector-set-rubber-boots-different-shapes-colors-isolated-white-background_907924-220.jpg' },
        { name: "Men's Sandals", price: 359.99, image: 'https://tse1.mm.bing.net/th?id=OIP.lC8PwAham5YrX6wiMcjjPgHaHa&pid=Api&P=0&h=180' },
        { name: "Men's Sneakers", price: 659.99, image: 'https://tse3.mm.bing.net/th?id=OIP.kRlvAixWTfmrmo-QvWvwzwHaE8&pid=Api&P=0&h=180' },
        { name: "Men's Boots", price: 859.99, image: 'https://tse4.mm.bing.net/th?id=OIP.0a4yBRdZPX_Qk-Ley1Oc5wHaJE&pid=Api&P=0&h=180' },
        { name: "Men's Sandals", price: 539.99, image: 'https://tse2.mm.bing.net/th?id=OIP.vryGX464jMIWnd2YTMYTXQHaHa&pid=Api&P=0&h=180' },
        { name: "Men's Sneakers", price: 659.99, image: 'https://tse4.mm.bing.net/th?id=OIP._OSqd87JejDiyIJV1n88qAHaE7&pid=Api&P=0&h=180' },
        { name: "Men's Boots", price: 789.99, image: 'https://tse1.mm.bing.net/th?id=OIP.4cl-YGr3TlLrYrW71O2BiAHaHa&pid=Api&P=0&h=180' },
        { name: "Men's Sandals", price: 739.99, image: 'https://tse3.mm.bing.net/th?id=OIP.DzaZrOz7-vmcAsrciHUBtwHaHa&pid=Api&P=0&h=180s' },
        { name: "Men's Sneakers", price: 559.99, image: 'https://tse2.mm.bing.net/th?id=OIP.or7paeCLR05psCbHQJk0_QHaEK&pid=Api&P=0&h=180' },
        { name: "Men's Boots", price: 689.99, image: 'https://tse2.mm.bing.net/th?id=OIP.qWey_wjkupjMSs3yDYi70gHaHa&pid=Api&P=0&h=180' },
    ],
    'women-footwear': [
        { name: "Women's Heels", price: 549.99, image: 'https://tse3.mm.bing.net/th?id=OIP.62rCQ0-qR1WTy4C4GLYgHQHaGj&pid=Api&P=0&h=180' },
        { name: "Women's Flats", price: 539.99, image: 'https://th.bing.com/th/id/OIP._2w465AOoVD63LRDc9uRkwHaJQ?rs=1&pid=ImgDetMain' },
        { name: "Women's Boots", price: 579.99, image: 'https://img.kwcdn.com/product/visage/image/1665477587368/9077685415375322357.png' },
        { name: "Women's Heels", price: 649.99, image: 'http://pluspng.com/img-png/high-heel-png-hd-red-heel-clipart-high-heel-shoes-png-hd-2500.png' },
        { name: "Women's Flats", price: 639.99, image: 'https://th.bing.com/th/id/OIP.a8_bxWLNICkb-0p9zXnFigAAAA?rs=1&pid=ImgDetMain' },
        { name: "Women's Boots", price: 579.99, image: 'https://th.bing.com/th/id/OIP.iWtsVN0MUORSlQ8evxLzYAHaHa?rs=1&pid=ImgDetMain'},
        { name: "Women's Heels", price: 549.99, image: 'https://tse3.mm.bing.net/th?id=OIP.YoGB-1fSY9c8bZ0iWvky0wHaHa&pid=Api&P=0&h=180' },
        { name: "Women's Flats", price: 339.99, image: 'https://cdn.shopify.com/s/files/1/0312/2921/products/1_237a64a1-9da6-4bac-a2e5-7797e8dc8f73.jpg?v=1555383965' },
        { name: "Women's Boots", price: 579.99, image: 'https://assetscdn1.paytm.com/images/catalog/product/F/FO/FOOCOMMANDER-HIISHK898383EBC52D5/1564595732409_0..jpg' },
        { name: "Women's Heels", price: 649.99, image: 'https://tse4.mm.bing.net/th?id=OIP.riUgXs3xoGsopwbN93O5bQHaJQ&pid=Api&P=0&h=180' },
        { name: "Women's Flats", price: 639.99, image: 'https://th.bing.com/th/id/OIP.tL6KZ_UNu7FocD7nb1OpwwHaHa?rs=1&pid=ImgDetMain' },
        { name: "Women's Boots", price: 379.99, image: 'https://hip2save.com/wp-content/uploads/2018/07/sporto-womens-boots.jpg?resize=1200%2C630&strip=all' },
        { name: "Women's Heels", price: 749.99, image: 'https://tse1.mm.bing.net/th?id=OIP.AzMwhBPpLyYvdingl7iHIQHaLH&pid=Api&P=0&h=180' },
        { name: "Women's Flats", price: 739.99, image: 'https://i5.walmartimages.com/asr/309ae993-6456-4054-be83-99de0644eb38_1.7211f5d8ef7e6aeb9bb9aa13078af76b.jpeg' },
        { name: "Women's Boots", price: 679.99, image: 'https://outdoor-and-country-res.cloudinary.com/image/upload/e_trim:2/bo_8px_solid_white/c_pad,b_white,w_1000,h_1200,f_auto,q_auto/v1537186640/product/184328.jpg' },
        { name: "Women's Heels", price: 549.99, image: 'https://i.pinimg.com/originals/b2/5d/a9/b25da9281d3a5a1404f27f87dbba9d58.jpg' },
        { name: "Women's Flats", price: 639.99, image: 'https://i.pinimg.com/originals/5e/6e/ac/5e6eac2f5c180092fd879fcb41527a7e.jpg' },
        { name: "Women's Boots", price: 679.99, image: 'https://th.bing.com/th/id/OIP.mWdQqayhg3DsmDOo8rRY5gHaJ4?rs=1&pid=ImgDetMain'},
        { name: "Women's Heels", price: 649.99, image: 'https://img.freepik.com/premium-photo/stylish-purple-high-heels-color-background_773922-10760.jpg' },
        { name: "Women's Flats", price: 439.99, image: 'https://th.bing.com/th/id/OIP.ZQudAnued24awViyrwUEVQHaJ3?rs=1&pid=ImgDetMain' },
        { name: "Women's Boots", price: 679.99, image: 'https://m.media-amazon.com/images/I/71RlOgFT-wL._UL1500_.jpg' },
        
    ],
    'kids': [
        { name: "Kids T-Shirt", price: 119.99, image: 'https://th.bing.com/th/id/OIP.HwKnZx7UDpnbzga3oyYxqwHaHa?rs=1&pid=ImgDetMain' },
        { name: "Kids Jeans", price: 244.99, image: 'https://www.dhresource.com/0x0/f2/albu/g5/M00/80/15/rBVaJFjks0GAdeX8AAK1Kdm527A592.jpg/childrens-trousers-spring-new-baby-boy-jeans.jpg' },
        { name: "Kids Hoodie", price: 354.99, image: 'https://th.bing.com/th/id/OIP.RU_CcweRl_6rR4NujvhUgQHaF7?rs=1&pid=ImgDetMain' },
        { name: "Kids Shirt", price: 159.99, image: 'https://5.imimg.com/data5/LO/KP/MY-40217080/premium-quality-kids-shirt-500x500.jpg' },
        { name: "Kids Jeans", price: 524.99, image: 'https://th.bing.com/th/id/OIP.pBr1ZGhaSCe3l65BpwgrNQHaHa?rs=1&pid=ImgDetMain' },
        { name: "Kids Hoodie", price: 634.99, image: 'https://www.jockey.in/cdn/shop/products/AB37_BLACK_0103_S223_JKY_1_34097f66-89cc-413f-be35-4b6f44143dd8.webp?v=1700004320&width=560' },
        { name: "Kids T-Shirt", price: 519.99, image: 'https://media.landmarkshops.in/cdn-cgi/image/h=735,w=508,q=85,fit=cover/max-new/1000014217944-Green-GREEN-1000014217944_02-2100.jpg' },
        { name: "Kids Jeans", price: 624.99, image: 'https://5.imimg.com/data5/SELLER/Default/2022/8/HI/XC/HO/87726727/kids-casual-wear-jeans-500x500.jpg' },
        { name: "Kids Hoodie", price: 734.99, image: 'https://5.imimg.com/data5/DP/PX/AL/SELLER-7064954/kids-hoodies-1000x1000.jpg' },
        { name: "Kids T-Shirt", price: 719.99, image: 'https://3.imimg.com/data3/GW/CV/MY-9881705/kids-wear-250x250.jpeg' },
        { name: "Kids Jeans", price: 624.99, image: 'https://5.imimg.com/data5/SELLER/Default/2022/12/AF/BN/XZ/180877381/black-kid-jeans-1000x1000.jpg' },
        { name: "Kids Hoodie", price: 634.99, image: 'https://www.kiskissing.com/media/catalog/product/cache/fa58778e6bc193ab55df1e6c4c736788/2/0/200921367_1__1.jpg' },
        { name: "Kids Shirt", price: 619.99, image: 'https://th.bing.com/th/id/OIP.vqYrioS746M5ZgZEWZ-hbAHaHa?rs=1&pid=ImgDetMain' },
        { name: "Kids Jeans", price: 624.99, image: 'https://i1.adis.ws/i/truworths/prod5763442_1' },
        { name: "Kids Hoodie", price: 354.99, image: 'https://www.bigw.com.au/medias/sys_master/images/images/he4/hf8/34709306277918.jpg' },
        { name: "Kids T-Shirt", price: 519.99, image: 'https://5.imimg.com/data5/IV/DA/MY-18717674/kids-blue-plain-cotton-shirt-500x500.jpg' },
        { name: "Kids Jeans", price: 264.99, image: 'https://i5.walmartimages.ca/images/Large/701/483/718191701483.jpg' },
        { name: "Kids Hoodie", price: 634.99, image: 'https://th.bing.com/th/id/OIP.nDOKplDQFXvClrEKt-6Q8QHaHa?rs=1&pid=ImgDetMain' },
        { name: "Kids Shirt", price: 619.99, image: 'https://th.bing.com/th/id/OIP.0pQW11BT7ANbfQDzggg3lwHaHa?rs=1&pid=ImgDetMain' },
        { name: "Kids Jeans", price: 524.99, image: 'https://5.imimg.com/data5/UI/IQ/OY/ANDROID-77077491/product-jpeg-500x500.jpg' },
        { name: "Kids Hoodie", price: 634.99, image: 'https://th.bing.com/th/id/OIP.9DWib2eWWt6RZOxco0luugHaHa?w=800&h=800&rs=1&pid=ImgDetMain' },
        { name: "Kids T-Shirt", price: 619.99, image: 'https://th.bing.com/th/id/OIP.K4LhFsjVjipVq8XpJ7ofHwAAAA?w=327&h=409&rs=1&pid=ImgDetMain' },
        { name: "Kids Jeans", price: 524.99, image: 'https://5.imimg.com/data5/LQ/XI/NS/ANDROID-66835568/product-jpeg-500x500.jpg' },
        { name: "Kids Hoodie", price: 634.99, image: 'https://cdn.fcglcdn.com/brainbees/images/products/583x720/17587545a.webp' },
        { name: "Kids Shirt", price: 419.99, image: 'https://1.bp.blogspot.com/-AeD_nedR6gg/XwpvYGhSkFI/AAAAAAAADTc/XHBTCI_Ut_ocwenR_vZJh-hJuFAdzM0vQCLcBGAsYHQ/s800/246c0a9f-de83-40d4-ad98-91b25b163013.jpg' },
        { name: "Kids Jeans", price: 524.99, image: 'https://4.imimg.com/data4/FI/TG/ANDROID-40852210/product-500x500.jpeg' },
        { name: "Kids Hoodie", price: 634.99, image: 'https://img.ltwebstatic.com/images3_pi/2021/06/15/1623757942ac0aeb5d8ed241e51ed6f33f9c1df4eb_thumbnail_405x552.jpg' },
    ],
    'electronics': [
        { name: "Iphone 13", price: 499.99, image: 'https://th.bing.com/th/id/OIP.zf-B_vhkQ0SlZGy0nmXDtAHaKX?rs=1&pid=ImgDetMain' },
        { name: " ASUS Laptop", price: 899.99, image: 'https://pisces.bbystatic.com/image2/BestBuy_US/images/products/6077/6077503ld.jpg' },
        { name: " BOAT Headphones", price: 796.99, image: 'https://m.media-amazon.com/images/I/61TqvJ3mYPL._SL1500_.jpg' },
        { name: "OPPO A15 ", price: 499.99, image: 'https://th.bing.com/th/id/OIP.ynEi7g_FyKui5W8uLySx1QHaHa?rs=1&pid=ImgDetMain' },
        { name: "HP Laptop", price: 899.99, image: 'https://th.bing.com/th/id/OIP.8dONY82usxXQzZHJ_OgwfQHaFR?rs=1&pid=ImgDetMain' },
        { name: "REALME BUDS", price: 795.99, image: 'https://rukminim1.flixcart.com/image/832/832/kfoapow0-0/headphone/b/j/e/rma210-realme-original-imafw2ptvwgrgvkp.jpeg?q=70' },
        { name: "VIVO V27", price: 499.99, image: 'https://th.bing.com/th/id/OIP.e4HPwRf2PrIi8n27w2ETTAHaHa?rs=1&pid=ImgDetMain' },
        { name: "DELL Laptop", price: 899.99, image: 'https://www.bhphotovideo.com/images/images2500x2500/Dell_I14RN4110_7255DBK_Inspiron_14R_i14RN4110_7255DBK_14_800951.jpg' },
        { name: "HOPPUP Headphones", price: 769.99, image: 'https://th.bing.com/th/id/OIP.1z8o3sKAgkO_auDMrk7eYAHaHa?rs=1&pid=ImgDetMain' },
        { name: "IQOO Z6", price: 499.99, image: 'https://th.bing.com/th/id/OIP.XyDfmuKpyMAM-CRfYahfcgAAAA?rs=1&pid=ImgDetMain' },
        { name: "MSI Laptop", price: 899.99, image: 'https://th.bing.com/th/id/OIP.FpkbZvqxH_N4FRsmiIZ7TgHaFt?rs=1&pid=ImgDetMain' },
        { name: "JBL Headphones", price: 769.99, image: 'https://th.bing.com/th/id/OIP.DpO9BvSC8255RfrqM4QGqgHaHa?rs=1&pid=ImgDetMain' },
        { name: "ONR PLUS CE3", price: 499.99, image: 'https://m.media-amazon.com/images/I/61LB+d0vheL._SX522_.jpg' },
        { name: "MACBOOK", price: 899.99, image: 'https://th.bing.com/th/id/R.1edf1a0296c2175e367e16f5251cd85d?rik=NqgjbkPLtQXrXQ&riu=http%3a%2f%2fwww.likenewpcs.com%2fwp-content%2fuploads%2f2016%2f09%2fMacBook-Pro-17-_2.jpg%3fx14160&ehk=IpSWn8auG1MKySHxGzBB5UfcTAUdblkMiW9ASLzLPbM%3d&risl=&pid=ImgRaw&r=0' },
        { name: "NOISE Headphones", price: 769.99, image: 'https://i.gadgets360cdn.com/products/large/1-800x1004-1668527939.jpg' },
        { name: "SAMSUNG S24 ULTRA", price: 499.99, image: 'https://m.media-amazon.com/images/I/81vxWpPpgNL.jpg' },
        { name: "LENOVO Laptop", price: 899.99, image: 'https://th.bing.com/th/id/OIP.BTQIfJRD5V8KbLavzojHegHaFD?rs=1&pid=ImgDetMain' },
        { name: "SAMSUNG Headphones", price: 769.99, image: 'https://images-na.ssl-images-amazon.com/images/G/01/aplusautomation/vendorimagessc_b00kggk71a-01main_lg._CB347760846_.jpg' },
        { name: "POCO M6 PRO", price: 499.99, image: 'https://cdn.zeebiz.com/sites/default/files/2023/09/08/259800-pocom6pro5greview.jpg?im=FitAndFill=(1200,900)' },
        { name: "JIOBOOK Laptop", price: 899.99, image: 'https://images.lifestyleasia.com/wp-content/uploads/sites/7/2023/08/02115505/jiobook-a-1600x900.jpeg' },
    ]
};

// Optional enriched metadata per product (description, colors, sizes, specs, features)
const productMetadata = {
    "Men's Jeans": {
        brand: 'DenimCo',
        description: 'Classic straight-fit denim with stretch for all-day comfort.',
        colors: ['#1f2937', '#374151', '#111827'],
        sizes: ['28', '30', '32', '34', '36'],
        material: '99% Cotton, 1% Elastane',
        quality: 'Premium Grade',
        warranty: '6 months stitching warranty',
        features: ['Stretch fabric', 'Fade resistant', 'Classic 5-pocket styling'],
        specs: { Fit: 'Straight', Rise: 'Mid-rise', Closure: 'Zip fly with button', Care: 'Machine wash cold' }
    },
    "Men's Sneakers": {
        brand: 'Stride',
        description: 'Lightweight everyday sneakers with breathable mesh and cushioned sole.',
        colors: ['#111827', '#d1d5db', '#1e3a8a'],
        sizes: ['7', '8', '9', '10', '11'],
        material: 'Mesh upper, EVA sole',
        quality: 'A+ QC certified',
        warranty: '1 year against manufacturing defects',
        features: ['Breathable mesh', 'Memory foam insole', 'Anti-skid outsole'],
        specs: { Weight: '260g (per shoe)', Arch: 'Neutral', Lacing: 'Standard', Waterproof: 'No' }
    },
    "Laptop": {
        brand: 'TechCore',
        description: 'Thin-and-light performance laptop suitable for work and entertainment.',
        colors: ['#374151', '#9ca3af'],
        sizes: ['13"', '15"'],
        material: 'Aluminium chassis',
        quality: 'Premium build',
        warranty: '2 years carry-in warranty',
        features: ['Backlit keyboard', 'Fast charge', 'Wi‑Fi 6'],
        specs: { CPU: 'Intel i5 12th Gen', RAM: '16GB', Storage: '512GB SSD', Display: '15.6" FHD IPS' }
    },
    // Phones
    "Iphone 13": {
        brand: 'Apple',
        description: 'iPhone 13 with A15 Bionic, dual‑camera system and all‑day battery life.',
        colors: ['#111827', '#dc2626', '#2563eb', '#16a34a'],
        sizes: [],
        material: 'Aluminium and glass',
        quality: 'Premium',
        warranty: '1 year limited warranty',
        features: ['A15 Bionic', '5G', 'Cinematic Mode', 'Super Retina XDR'],
        specs: { Chip: 'A15 Bionic', Display: '6.1" OLED', Cameras: '12MP dual', Battery: 'Up to 19 hrs video', Storage: '128/256/512GB' }
    },
    "SAMSUNG S24 ULTRA": {
        brand: 'Samsung',
        description: 'Galaxy S24 Ultra with powerful processor, high‑end cameras and S Pen.',
        colors: ['#111827', '#6b7280', '#a855f7'],
        sizes: [],
        material: 'Armor Aluminum + Glass',
        quality: 'Flagship',
        warranty: '1 year manufacturer warranty',
        features: ['S Pen', 'Pro-grade camera', '120Hz AMOLED'],
        specs: { Chip: 'Snapdragon flagship', Display: '6.8" QHD+ AMOLED 120Hz', Cameras: 'Quad camera system', Battery: '5000mAh', Storage: '256GB+' }
    },
    "OPPO A15": {
        brand: 'OPPO',
        description: 'Budget smartphone with large display and triple camera.',
        colors: ['#0ea5e9', '#111827'],
        features: ['AI Camera', 'Large display'],
        specs: { Display: '6.52" HD+', RAM: '3GB', Storage: '32GB', Battery: '4230mAh' }
    },
    "VIVO V27": {
        brand: 'Vivo',
        description: 'Stylish phone with color‑changing design and strong cameras.',
        colors: ['#60a5fa', '#111827'],
        features: ['OIS camera', 'AMOLED 120Hz'],
        specs: { Display: '6.78" AMOLED 120Hz', Chip: 'Dimensity series', RAM: '8GB+', Storage: '128GB+', Battery: '4600mAh' }
    },
    "IQOO Z6": {
        brand: 'iQOO',
        description: 'Performance‑focused 5G phone for gaming and daily use.',
        colors: ['#111827', '#2563eb'],
        features: ['120Hz display', '5G'],
        specs: { Display: '6.58" 120Hz', Chip: 'Snapdragon 695', RAM: '6GB+', Storage: '128GB', Battery: '5000mAh' }
    },
    "POCO M6 PRO": {
        brand: 'POCO',
        description: 'Value 5G phone with strong battery and smooth display.',
        colors: ['#111827', '#16a34a'],
        features: ['90Hz display', '5000mAh'],
        specs: { Display: '6.79" 90Hz', Chip: 'Snapdragon 4 Gen 2', RAM: '4GB+', Storage: '64GB+', Battery: '5000mAh' }
    },
    "ONR PLUS CE3": {
        brand: 'OnePlus',
        description: 'OnePlus Nord CE 3 with fast charging and smooth AMOLED.',
        colors: ['#2563eb', '#111827'],
        features: ['80W fast charge', '120Hz AMOLED'],
        specs: { Display: '6.7" AMOLED 120Hz', Chip: 'Snapdragon 782G', RAM: '8GB+', Storage: '128GB+', Battery: '5000mAh' }
    },
    // Laptops
    "DELL Laptop": {
        brand: 'Dell',
        description: 'Dell Inspiron series laptop for everyday productivity.',
        colors: ['#374151', '#9ca3af'],
        material: 'Aluminium/Plastic blend',
        quality: 'Reliable build',
        warranty: '1 year onsite',
        features: ['Backlit keyboard', 'Wi‑Fi 6', 'Fast charge'],
        specs: { CPU: 'Intel Core i5', RAM: '8GB', Storage: '512GB SSD', Display: '15.6" FHD', OS: 'Windows 11' }
    },
    "HP Laptop": {
        brand: 'HP',
        description: 'HP laptop with long battery life and crisp FHD display.',
        colors: ['#374151', '#9ca3af'],
        material: 'Plastic/Metal',
        quality: 'Daily use',
        warranty: '1 year',
        features: ['FHD screen', 'Fast charge'],
        specs: { CPU: 'Intel/AMD', RAM: '8GB', Storage: '512GB SSD', Display: '15.6" FHD', OS: 'Windows 11' }
    },
    "MSI Laptop": {
        brand: 'MSI',
        description: 'MSI performance laptop suitable for creators and gamers.',
        colors: ['#111827'],
        material: 'Metal chassis',
        quality: 'High performance',
        warranty: '2 years',
        features: ['High refresh display', 'Dedicated GPU'],
        specs: { CPU: 'Intel Core i7', GPU: 'NVIDIA GeForce', RAM: '16GB', Storage: '1TB SSD', Display: '15.6" 144Hz' }
    },
    "ASUS Laptop": {
        brand: 'ASUS',
        description: 'ASUS thin‑and‑light laptop with OLED display options.',
        colors: ['#111827', '#9ca3af'],
        material: 'Aluminium',
        quality: 'Premium',
        warranty: '1 year global',
        features: ['ErgoLift hinge', 'Fast charge'],
        specs: { CPU: 'Intel Core i5/i7', RAM: '16GB', Storage: '512GB SSD', Display: '14–15.6" FHD/OLED' }
    },
    "LENOVO Laptop": {
        brand: 'Lenovo',
        description: 'Lenovo IdeaPad/ThinkPad series for work and study.',
        colors: ['#374151'],
        material: 'Plastic/Metal',
        quality: 'Business ready',
        warranty: '1 year',
        features: ['RapidCharge', 'Privacy shutter'],
        specs: { CPU: 'Intel Core', RAM: '8–16GB', Storage: '512GB SSD', Display: '14–15.6" FHD' }
    },
    "MACBOOK": {
        brand: 'Apple',
        description: 'MacBook with Apple silicon for exceptional performance and battery life.',
        colors: ['#9ca3af', '#f59e0b', '#111827'],
        material: 'Aluminium unibody',
        quality: 'Premium',
        warranty: '1 year limited warranty',
        features: ['Retina display', 'Magic Keyboard', 'macOS'],
        specs: { Chip: 'Apple M‑series', RAM: '8–16GB unified', Storage: '256GB–1TB SSD', Display: '13–14" Retina' }
    },
    "JIOBOOK Laptop": {
        brand: 'Jio',
        description: 'Affordable lightweight laptop aimed at everyday tasks.',
        colors: ['#2563eb', '#111827'],
        material: 'Plastic',
        quality: 'Entry level',
        warranty: '1 year',
        features: ['Long battery life', 'Lightweight'],
        specs: { CPU: 'Entry-level SoC', RAM: '4GB/8GB', Storage: '64–128GB', Display: '14" HD/FHD' }
    },
    // Audio
    "BOAT Headphones": {
        brand: 'boAt',
        description: 'Wireless headphones with deep bass and long battery life.',
        colors: ['#111827', '#ef4444'],
        features: ['Bluetooth', 'Deep bass', 'Voice assistant'],
        specs: { Battery: 'Up to 20 hrs', Drivers: '40mm', Charging: 'USB‑C' }
    },
    "REALME BUDS": {
        brand: 'realme',
        description: 'True wireless earbuds with AI ENC and fast charging.',
        colors: ['#111827', '#22c55e'],
        features: ['ENC', 'Fast charge'],
        specs: { Playback: 'Up to 20 hrs with case', Latency: 'Low-latency mode' }
    },
    "JBL Headphones": {
        brand: 'JBL',
        description: 'Signature JBL sound with powerful bass and comfort fit.',
        colors: ['#111827', '#f59e0b'],
        features: ['Pure Bass', 'Bluetooth'],
        specs: { Battery: 'Up to 30 hrs', Drivers: '40mm' }
    },
    "NOISE Headphones": {
        brand: 'Noise',
        description: 'ANC wireless headphones for daily commute and calls.',
        colors: ['#111827', '#6b7280'],
        features: ['ANC', 'Dual pairing'],
        specs: { Battery: 'Up to 35 hrs', Charging: 'USB‑C' }
    },
    "SAMSUNG Headphones": {
        brand: 'Samsung',
        description: 'Wireless audio tuned for Galaxy devices.',
        colors: ['#111827', '#6b7280'],
        features: ['Auto Switch', 'Fast Pair'],
        specs: { Codec: 'SSC/Scalable', Battery: 'Long battery' }
    },
    "HOPPUP Headphones": {
        brand: 'HOPPUP',
        description: 'Budget wireless headphones with comfortable cushioning.',
        colors: ['#111827'],
        features: ['Bluetooth', 'Foldable design'],
        specs: { Battery: 'Up to 15 hrs', Charging: 'Micro‑USB' }
    }
};

// Generate sensible defaults when explicit metadata is missing
function getProductMetadata(product, category) {
    const name = (product.name || '').trim();
    const explicit = productMetadata[name] || productMetadata[product.name];
    if (explicit) return explicit;

    const baseColors = ['#111827','#374151','#9ca3af','#f59e0b','#2563eb'];
    const pick = (n) => baseColors.slice(0, Math.max(1, Math.min(n, baseColors.length)));
    const nowarranty = 'No official warranty';

    switch (category) {
        case 'men-clothes':
        case 'women-clothes':
        case 'kids': {
            return {
                brand: 'Generic Apparel',
                description: `${product.name} made from soft, breathable fabric for everyday comfort.`,
                colors: pick(3),
                sizes: ['S','M','L','XL'],
                material: 'Cotton blend',
                quality: 'Standard',
                warranty: nowarranty,
                features: ['Breathable fabric','Easy-care','Everyday fit'],
                specs: { Fit: 'Regular', Care: 'Machine wash cold', Return: '7 days' }
            };
        }
        case 'men-footwear':
        case 'women-footwear': {
            return {
                brand: 'Generic Footwear',
                description: `${product.name} designed for daily wear with cushioned insole.`,
                colors: pick(3),
                sizes: ['6','7','8','9','10','11'],
                material: 'Synthetic upper, EVA sole',
                quality: 'Standard',
                warranty: '6 months against manufacturing defects',
                features: ['Cushioned insole','Anti-skid outsole','Lightweight'],
                specs: { Arch: 'Neutral', Closure: 'Lace-up', Warranty: '6 months' }
            };
        }
        case 'electronics': {
            return {
                brand: 'Generic Electronics',
                description: `${product.name} built for reliable performance and great value.`,
                colors: pick(2),
                sizes: [],
                material: 'ABS + metal',
                quality: 'QC checked',
                warranty: '1 year limited warranty',
                features: ['Energy efficient','Low maintenance','Modern design'],
                specs: { Model: product.name, Warranty: '1 year', Support: 'Email/Chat' }
            };
        }
        default: {
            return {
                brand: 'Generic',
                description: product.name,
                colors: pick(2),
                sizes: [],
                material: 'Standard',
                quality: 'Standard',
                warranty: nowarranty,
                features: ['Good value','Ready to use'],
                specs: { Name: product.name }
            };
        }
    }
}

// --- Lightweight analytics logging for user-side events ---
function logEvent(eventType, payload) {
    try {
        const key = 'analyticsEvents';
        const events = JSON.parse(localStorage.getItem(key) || '[]');
        events.push({ type: eventType, ts: new Date().toISOString(), ...payload });
        localStorage.setItem(key, JSON.stringify(events));
    } catch (e) {}
}

// Feedback helpers (global) for listing ratings
function getProductFeedbackList(productName) {
    try { return JSON.parse(localStorage.getItem(`productFeedback:${productName}`) || '[]'); } catch(e) { return []; }
}

function getAverageRating(productName) {
    const list = getProductFeedbackList(productName);
    if (!list.length) return null;
    const sum = list.reduce((s, i) => s + (Number(i.rating) || 0), 0);
    return sum / list.length;
}

function renderStarString(ratingNumber) {
    const n = Math.max(0, Math.min(5, Math.round(ratingNumber || 0)));
    return '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n);
}

// --- Simple offers/coupons engine ---
const coupons = [
    { code: 'WELCOME10', type: 'percent', amount: 10, min: 0, description: '10% off for new users' },
    { code: 'SAVE150', type: 'flat', amount: 150, min: 999, description: '₹150 off on orders over ₹999' },
    { code: 'FREESHIP', type: 'flat', amount: 50, min: 499, description: '₹50 off as shipping credit' }
];

let activeCoupon = null;

function parseAmount(text) {
    if (typeof text === 'number') return text;
    const n = parseFloat(String(text).replace(/[^0-9.]/g, '')) || 0;
    return n;
}

function computeDiscount(total, coupon) {
    if (!coupon) return 0;
    if (total < (coupon.min || 0)) return 0;
    return coupon.type === 'percent' ? Math.floor((coupon.amount / 100) * total) : Math.min(coupon.amount, total);
}

function getCartTotal() {
    const txt = document.querySelector('.total-price')?.textContent || '0';
    return parseAmount(txt);
}

function getPayTotal() {
    const total = getCartTotal();
    const discount = computeDiscount(total, activeCoupon);
    return Math.max(0, total - discount);
}

function getPayTotalFormatted() {
    return '₹' + getPayTotal().toFixed(2);
}

let cart = [];

// Initialize wallet data from local storage or create new
let walletData = JSON.parse(localStorage.getItem('walletData')) || {
    balance: 0,
    transactions: []
};

// Function to save wallet data to local storage
function saveWalletData() {
    localStorage.setItem('walletData', JSON.stringify(walletData));
}

// Add order data structure
const orderData = {
    orders: [
    ]
};

// Add address data structure
const addressData = {
    addresses: []
};

// Handle menu button click - use event delegation to ensure it always works
function setupMenuButton() {
const menuBtn = document.querySelector('.menu-btn');
const menuModal = document.getElementById('menuModal');
const closeMenuBtn = document.querySelector('.close-menu');

    if (menuBtn) {
        // Remove existing listeners and add new one
        const newMenuBtn = menuBtn.cloneNode(true);
        menuBtn.parentNode.replaceChild(newMenuBtn, menuBtn);
        newMenuBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (menuModal) {
    menuModal.style.display = 'block';
            }
        });
    }

    if (closeMenuBtn) {
        closeMenuBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (menuModal) {
    menuModal.style.display = 'none';
            }
        });
    }
}

// Initialize menu button on page load
setupMenuButton();

// Also use event delegation on document for menu button (fallback)
document.addEventListener('click', (e) => {
    if (e.target.closest('.menu-btn')) {
        e.preventDefault();
        e.stopPropagation();
        const menuModal = document.getElementById('menuModal');
        if (menuModal) {
            menuModal.style.display = 'block';
        }
    }
    if (e.target.closest('.close-menu')) {
        e.preventDefault();
        e.stopPropagation();
        const menuModal = document.getElementById('menuModal');
        if (menuModal) {
            menuModal.style.display = 'none';
        }
    }
});

// Handle cart button - use event delegation to ensure it always works
function setupCartButton() {
const cartBtn = document.querySelector('.cart-btn');
const cartModal = document.querySelector('.cart-modal');
const closeCartBtn = document.querySelector('.close-cart');
    const menuModal = document.getElementById('menuModal');

    if (cartBtn) {
        // Remove existing listeners and add new one
        const newCartBtn = cartBtn.cloneNode(true);
        cartBtn.parentNode.replaceChild(newCartBtn, cartBtn);
        newCartBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (cartModal) {
    cartModal.style.display = 'block';
            }
            if (menuModal) {
    menuModal.style.display = 'none';
            }
        });
    }

    if (closeCartBtn) {
        closeCartBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (cartModal) {
    cartModal.style.display = 'none';
            }
        });
    }
}

// Initialize cart button on page load
setupCartButton();

// Also use event delegation for cart button (fallback)
document.addEventListener('click', (e) => {
    if (e.target.closest('.cart-btn')) {
        e.preventDefault();
        e.stopPropagation();
        const cartModal = document.querySelector('.cart-modal');
        const menuModal = document.getElementById('menuModal');
        if (cartModal) {
            cartModal.style.display = 'block';
        }
        if (menuModal) {
            menuModal.style.display = 'none';
        }
    }
    if (e.target.closest('.close-cart')) {
        e.preventDefault();
        e.stopPropagation();
        const cartModal = document.querySelector('.cart-modal');
        if (cartModal) {
            cartModal.style.display = 'none';
        }
    }
    
    // Back button event delegation (fallback)
    if (e.target.closest('.back-to-list')) {
        e.preventDefault();
        e.stopPropagation();
        const backBtn = e.target.closest('.back-to-list');
        const productDetail = backBtn.closest('.product-detail');
        
        if (productDetail) {
            // Clear only the product detail, not the entire main content
            const main = document.querySelector('.main-content');
            
            if (productDetail && productDetail.parentNode) {
                productDetail.remove();
            } else if (main) {
                // If no product detail found, clear main but recreate products-grid
                main.innerHTML = '<div class="products-grid"></div>';
            }
            
            // Immediately show products grid and navigation
            let productsGrid = document.querySelector('.products-grid');
            const mainNav = document.querySelector('.main-nav');
            
            if (!productsGrid && main) {
                // Create products grid if it doesn't exist
                productsGrid = document.createElement('div');
                productsGrid.className = 'products-grid';
                productsGrid.style.display = 'grid';
                main.appendChild(productsGrid);
            } else if (productsGrid) {
                productsGrid.style.display = 'grid';
            }
            
            if (mainNav) {
                mainNav.style.display = 'block';
            }
            
            // Try to get the last category from sessionStorage or default to 'electronics'
            const lastCategory = sessionStorage.getItem('lastProductCategory') || 'electronics';
            renderProducts(lastCategory);
            
            // Ensure header and nav are visible
            const header = document.querySelector('.header');
            if (header) {
                header.style.pointerEvents = 'auto';
                header.style.zIndex = '1000';
                header.style.position = 'relative';
            }
            
            // Scroll to top
            window.scrollTo({ top: 0, behavior: 'smooth' });
            
            setupMenuButton();
            setupCartButton();
        }
    }
});

// Escape key to close modals
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        const cartModal = document.querySelector('.cart-modal');
        const menuModal = document.getElementById('menuModal');
        
        if (cartModal && cartModal.style.display === 'block') {
            cartModal.style.display = 'none';
        }
        if (menuModal && menuModal.style.display === 'block') {
            menuModal.style.display = 'none';
        }
        // Close any dynamically created modals
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            if (modal.style.display !== 'none' && modal.style.display !== '') {
                modal.remove();
            }
        });
    }
});

// Utility to format currency
function formatCurrency(amount) {
    return '₹' + amount.toFixed(2);
}

// Handle menu options for dashboard, profile, etc. - use event delegation
function handleMenuOptionClick(option) {
        const section = option.innerText.trim();
        hideAllSections();
        closeModals();

        switch (section) {
        case 'Home':
            // Show products listing page
            hideAllSections();
            
            // Clear any product detail or other content
            const main = document.querySelector('.main-content');
            const productDetail = main ? main.querySelector('.product-detail') : null;
            if (productDetail) {
                productDetail.remove();
            }
            
            // Ensure products grid exists
            let productsGrid = document.querySelector('.products-grid');
            if (!productsGrid && main) {
                productsGrid = document.createElement('div');
                productsGrid.className = 'products-grid';
                main.appendChild(productsGrid);
            }
            
            // Show products grid and navigation
            if (productsGrid) {
                productsGrid.style.display = 'grid';
            }
            const mainNav = document.querySelector('.main-nav');
            if (mainNav) {
                mainNav.style.display = 'block';
            }
            
            // Get the last viewed category or default to 'electronics'
            const lastCategory = sessionStorage.getItem('lastProductCategory') || 'electronics';
            renderProducts(lastCategory);
            
            // Ensure header is accessible
            const header = document.querySelector('.header');
            if (header) {
                header.style.pointerEvents = 'auto';
                header.style.zIndex = '1000';
                header.style.position = 'relative';
            }
            
            // Scroll to top
            window.scrollTo({ top: 0, behavior: 'smooth' });
            
            // Re-setup buttons
            setupMenuButton();
            setupCartButton();
            break;
            case 'Dashboard':
                renderDashboard();
                break;
            case 'Profile':
                const currentUser = JSON.parse(localStorage.getItem('currentUser'));
                if (currentUser) {
                    document.querySelector('.profile-content').innerHTML = `
                        <div class="profile-header">
                            <button class="back-to-products"><i class="fas fa-arrow-left"></i></button>
                            <h2>Profile</h2>
                        </div>
                        <div class="profile-container">
                            <div class="profile-info">
                                <div class="profile-avatar"><i class="fas fa-user-circle"></i></div>
                                <div class="profile-details">
                                    <h3>${currentUser.userName}</h3>
                                    <p><i class="fas fa-phone"></i> ${currentUser.mobile}</p>
                                    <p><i class="fas fa-birthday-cake"></i> Age: ${currentUser.userAge}</p>
                                </div>
                            </div>
                        </div>
                    `;
                } else {
                    document.querySelector('.profile-content').innerHTML = `
                        <div class="profile-header">
                            <button class="back-to-products"><i class="fas fa-arrow-left"></i></button>
                            <h2>Profile</h2>
                        </div>
                        <div class="profile-container">
                            <p>Please login to view your profile</p>
                        </div>
                    `;
                }
                document.querySelector('.profile-content').style.display = 'block';
                document.querySelector('.main-nav').style.display = 'block';

                // Add back button event
                const backBtnProfile = document.querySelector('.profile-content .back-to-products');
                if (backBtnProfile) {
                    backBtnProfile.onclick = function() {
                        hideAllSections();
                        document.querySelector('.products-grid').style.display = 'block';
                        document.querySelector('.main-nav').style.display = 'block';
                    };
                }
                break;
            case 'Order Management':
                renderOrderManagement();
                break;
            case 'Address':
                renderAddressContent();
                break;
            case 'Wallet':
                document.querySelector('.wallet-modal').style.display = 'block';
                document.querySelector('.main-nav').style.display = 'block';
                renderWalletContent();
                break;
            case 'Customer Support':
                renderCustomerSupport();
                break;
            case 'Transaction History':
                hideAllSections();
                document.querySelector('.main-nav').style.display = 'block';
                const transactionHistoryContent = document.createElement('div');
                transactionHistoryContent.className = 'transaction-history-content';
                transactionHistoryContent.innerHTML = `
                    <div class="transaction-history-header">
                        <button class="back-to-products"><i class="fas fa-arrow-left"></i></button>
                        <h2>Transaction History</h2>
                    </div>
                    <div class="transactions-list">
                        ${walletData.transactions.map(transaction => {
                            const date = new Date(transaction.date);
                            const formattedDate = date.toLocaleDateString('en-IN', { 
                                day: 'numeric',
                                month: 'numeric',
                                year: 'numeric'
                            });
                            const formattedTime = date.toLocaleTimeString('en-IN', {
                                hour: '2-digit',
                                minute: '2-digit',
                                hour12: true
                            });
                            return `
                                <div class="transaction-item ${transaction.type}">
                                    <div class="transaction-details">
                                        <div class="transaction-icon">
                                            <i class="fas fa-${transaction.type === 'credit' ? 'plus' : 'minus'}"></i>
                                        </div>
                                        <div class="transaction-info">
                                            <h4>${transaction.type === 'credit' ? 'Added' : 'Spent'} ₹${transaction.amount.toFixed(2)}</h4>
                                            <p style="margin:0.2rem 0 0.2rem 0;font-size:0.98em;">
                                                ${transaction.method ? 'Method: <b>' + transaction.method + '</b>' : ''}
                                                ${transaction.upi ? '<br>UPI: <b>' + transaction.upi + '</b>' : ''}
                                            </p>
                                            <p style="color:#888;font-size:0.95em;">${formattedDate} ${formattedTime}</p>
                                        </div>
                                    </div>
                                    <div class="transaction-amount ${transaction.type}">
                                        ${transaction.type === 'credit' ? '+' : '-'}₹${transaction.amount.toFixed(2)}
                                    </div>
                                </div>
                            `;
                        }).join('') || '<p class="no-transactions">No transactions yet.</p>'}
                    </div>
                `;
                document.querySelector('.main-content').appendChild(transactionHistoryContent);
                transactionHistoryContent.style.display = 'block';

                // Add back button event
                const transactionBackBtn = transactionHistoryContent.querySelector('.back-to-products');
                if (transactionBackBtn) {
                    transactionBackBtn.onclick = function() {
                        hideAllSections();
                        document.querySelector('.products-grid').style.display = 'block';
                        document.querySelector('.main-nav').style.display = 'block';
                        transactionHistoryContent.remove();
                    };
                }
                break;
            case 'Logout':
                // Redirect to first page
                window.location.href = '../first_page/first_page.html';
                break;
            default:
                document.querySelector('.products-grid').style.display = 'block';
                document.querySelector('.main-nav').style.display = 'block';
        }
}

// Set up menu option click handlers
const menuOptions = document.querySelectorAll('.menu-option');
menuOptions.forEach(option => {
    option.addEventListener('click', () => {
        handleMenuOptionClick(option);
    });
});

// Also use event delegation as fallback for dynamically added options
document.addEventListener('click', (e) => {
    const menuOption = e.target.closest('.menu-option');
    if (menuOption && document.getElementById('menuModal')?.style.display === 'block') {
        handleMenuOptionClick(menuOption);
    }
});

// Back to products from wallet
const backToProductsBtn = document.querySelector('.wallet-modal .back-to-products');

if (backToProductsBtn) {
    backToProductsBtn.addEventListener('click', () => {
        document.querySelector('.wallet-modal').style.display = 'none';
        document.querySelector('.products-grid').style.display = 'block';
        document.querySelector('.main-nav').style.display = 'block';
    });
}

// Optional: Close wallet modal by clicking outside it
window.addEventListener('click', function (e) {
    const walletModal = document.querySelector('.wallet-modal');
    if (e.target === walletModal) {
        walletModal.style.display = 'none';
        document.querySelector('.products-grid').style.display = 'block';
        document.querySelector('.main-nav').style.display = 'block';
    }
});

function renderProducts(category) {
    hideAllSections();
    
    // Clear any product detail view
    const main = document.querySelector('.main-content');
    if (main) {
        const productDetail = main.querySelector('.product-detail');
        if (productDetail) {
            productDetail.remove();
        }
    }
    
    // Show products grid and navigation
    const productsGrid = document.querySelector('.products-grid');
    const mainNav = document.querySelector('.main-nav');
    
    if (productsGrid) {
        productsGrid.style.display = 'grid';
    }
    if (mainNav) {
        mainNav.style.display = 'block';
    }
    
    // Ensure header is accessible
    const header = document.querySelector('.header');
    if (header) {
        header.style.pointerEvents = 'auto';
        header.style.zIndex = '1000';
        header.style.position = 'relative';
    }

    const grid = document.querySelector('.products-grid');
    grid.innerHTML = ''; // Clear previous products

    let items = products[category] || [];
    if (category === 'offers') {
        // Flatten all categories and tag with sale flags
        const all = Object.keys(products)
            .filter(k => k !== 'offers')
            .flatMap(k => products[k].map(p => ({ ...p, __source: k })));
        // Apply a sale price preview (e.g., 10% off) and BOGO badge
        items = all.map(p => ({ ...p, salePrice: Math.max(0, p.price * 0.9), bogo: true }));
    }
    if (items.length === 0) {
        grid.innerHTML = '<p>No products found in this category.</p>';
        return;
    }

    items.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        const showSale = category === 'offers' && (product.salePrice || product.bogo);
        const avg = getAverageRating(product.name);
        const ratingMarkup = avg ? `<div class="card-rating"><span class="stars">${renderStarString(avg)}</span><span class="count">(${getProductFeedbackList(product.name).length})</span></div>` : '';
        const priceMarkup = showSale
            ? `<p class="price"><span style='text-decoration:line-through;color:#9ca3af;margin-right:6px;'>₹${product.price.toFixed(2)}</span><span style='color:#059669;'>₹${(product.salePrice||product.price).toFixed(2)}</span></p>`
            : `<p class="price">₹${product.price.toFixed(2)}</p>`;
        const badge = showSale ? `<div class="badge-row">${product.salePrice?`<span class='badge sale'>SALE 10% OFF</span>`:''}${product.bogo?`<span class='badge bogo'>BOGO</span>`:''}</div>` : '';
        card.innerHTML = `
            <img src="${product.image}" alt="${product.name}">
            <h3>${product.name}</h3>
            ${badge}
            ${priceMarkup}
            ${ratingMarkup}
            <div class="quantity-controls" style="display:none;">
                <button class="quantity-btn decrease">-</button>
                <span class="quantity">1</span>
                <button class="quantity-btn increase">+</button>
            </div>
            <button class="add-to-cart">Add to Cart</button>
        `;
        grid.appendChild(card);

        // Open product detail on image/title click
        const openDetail = () => {
            logEvent('product_view', { productName: product.name, price: product.price });
            renderProductDetail(product, category);
        };
        card.querySelector('img').addEventListener('click', openDetail);
        card.querySelector('h3').addEventListener('click', openDetail);

        // Add to Cart button logic
        const addToCartBtn = card.querySelector('.add-to-cart');
        const quantityControls = card.querySelector('.quantity-controls');
        const quantitySpan = card.querySelector('.quantity');
        let quantity = 1;

        addToCartBtn.addEventListener('click', () => {
            addToCartBtn.style.display = 'none';
            quantityControls.style.display = 'flex';
            addProductToCart(product, quantity);
            logEvent('add_to_cart', { productName: product.name, qty: quantity, price: product.price });
        });

        // Increase quantity
        card.querySelector('.increase').addEventListener('click', () => {
            quantity++;
            quantitySpan.textContent = quantity;
            updateProductInCart(product, quantity);
        });

        // Decrease quantity
        card.querySelector('.decrease').addEventListener('click', () => {
            if (quantity > 1) {
                quantity--;
                quantitySpan.textContent = quantity;
                updateProductInCart(product, quantity);
            } else {
                // Remove from cart and reset controls
                quantity = 1;
                quantitySpan.textContent = quantity;
                quantityControls.style.display = 'none';
                addToCartBtn.style.display = 'block';
                removeProductFromCart(product);
            }
        });
    });
}

// Render product detail view with rating and feedback
function renderProductDetail(product, category) {
    // Store the category for back button navigation
    sessionStorage.setItem('lastProductCategory', category);
    
    hideAllSections();
    const main = document.querySelector('.main-content');
    if (main) {
    main.innerHTML = '';
    }

    const detail = document.createElement('div');
    detail.className = 'product-detail';
    const meta = getProductMetadata(product, category) || {};
    const colorDots = (meta.colors || []).map(c => `<span class="color-dot" style="background:${c}"></span>`).join('');
    const sizes = (meta.sizes || []).map(s => `<span class="size-pill">${s}</span>`).join('');
    const featureList = (meta.features || []).map(f => `<li>${f}</li>`).join('');
    const specRows = meta.specs ? Object.keys(meta.specs).map(k => `<div class="spec-row"><span>${k}</span><span>${meta.specs[k]}</span></div>`).join('') : '';

    detail.innerHTML = `
        <button class="back-to-list">← Back</button>
        <div class="detail-body">
            <div class="detail-image"><img src="${product.image}" alt="${product.name}"></div>
            <div class="detail-info">
                <h2>${product.name}</h2>
                <p class="detail-price">₹${product.price.toFixed(2)}</p>
                ${meta.brand ? `<p class="detail-brand">Brand: <strong>${meta.brand}</strong></p>` : ''}
                ${meta.description ? `<p class="detail-desc">${meta.description}</p>` : ''}
                ${(meta.colors && meta.colors.length) ? `<div class="detail-colors"><span>Colors:</span> ${colorDots}</div>` : ''}
                ${(meta.sizes && meta.sizes.length) ? `<div class="detail-sizes"><span>Sizes:</span> ${sizes}</div>` : ''}
                <div class="detail-rating-summary"></div>
                <div class="detail-actions">
                    <button class="detail-add-to-cart">Add to Cart</button>
                </div>
                ${(meta.features && meta.features.length) ? `<div class="detail-features"><h4>Key Features</h4><ul>${featureList}</ul></div>` : ''}
                ${meta.specs ? `<div class="detail-specs"><h4>Specifications</h4>${specRows}</div>` : ''}
                ${meta.quality ? `<div class="detail-quality"><strong>Quality:</strong> ${meta.quality}</div>` : ''}
                ${meta.warranty ? `<div class="detail-warranty"><strong>Warranty:</strong> ${meta.warranty}</div>` : ''}
                <div class="detail-feedback">
                    <h3>Customer Feedback</h3>
                    <div class="feedback-list"></div>
                    <div class="feedback-form">
                        <h4>Rate this product</h4>
                        <div class="stars" role="radiogroup" aria-label="Rating">
                            <button class="star" data-value="1" aria-label="1 star" type="button">★</button>
                            <button class="star" data-value="2" aria-label="2 stars" type="button">★</button>
                            <button class="star" data-value="3" aria-label="3 stars" type="button">★</button>
                            <button class="star" data-value="4" aria-label="4 stars" type="button">★</button>
                            <button class="star" data-value="5" aria-label="5 stars" type="button">★</button>
                        </div>
                        <textarea class="feedback-text" rows="3" placeholder="Share your feedback (optional)"></textarea>
                        <button class="submit-feedback-btn" type="button">Submit feedback</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    main.appendChild(detail);

    // Ensure header remains accessible
    const header = document.querySelector('.header');
    if (header) {
        header.style.pointerEvents = 'auto';
        header.style.zIndex = '1000';
        header.style.position = 'relative';
    }

    // Re-setup menu and cart buttons after rendering product detail
    setupMenuButton();
    setupCartButton();

    // Style injection (scoped minimal)
    const style = document.createElement('style');
    style.textContent = `
        .product-detail { padding: 20px; }
        .product-detail .back-to-list { 
            margin-bottom: 12px; 
            background:#f3f4f6; 
            border:none; 
            padding:8px 12px; 
            border-radius:8px; 
            cursor:pointer; 
            font-size: 14px;
            font-weight: 500;
            color: #374151;
            transition: all 0.2s ease;
            display: inline-block;
            z-index: 10;
            position: relative;
        }
        .product-detail .back-to-list:hover { 
            background:#e5e7eb; 
            transform: translateX(-2px);
        }
        .product-detail .back-to-list:active { 
            background:#d1d5db; 
        }
        .product-detail .back-to-list:focus { 
            outline: 2px solid #4F46E5;
            outline-offset: 2px;
        }
        .detail-body { display:grid; grid-template-columns: 1fr 1fr; gap: 20px; align-items:start; }
        .detail-image img { width:100%; border-radius:12px; box-shadow:0 4px 12px rgba(0,0,0,0.08); }
        .detail-info h2 { margin:0 0 8px; }
        .detail-price { font-weight:700; margin-bottom:8px; }
        .detail-brand { color:#374151; margin-bottom:6px; }
        .detail-desc { color:#4b5563; margin-bottom:10px; }
        .detail-colors { display:flex; align-items:center; gap:8px; margin:6px 0; }
        .color-dot { width:18px; height:18px; border-radius:50%; border:1px solid #e5e7eb; display:inline-block; }
        .detail-sizes { display:flex; align-items:center; gap:6px; margin:6px 0; flex-wrap:wrap; }
        .size-pill { padding:4px 8px; border:1px solid #e5e7eb; border-radius:999px; font-size:12px; }
        .detail-actions .detail-add-to-cart { background:#4F46E5; color:#fff; border:none; padding:10px 14px; border-radius:8px; cursor:pointer; }
        .detail-features { margin-top:14px; }
        .detail-features ul { padding-left:18px; color:#374151; }
        .detail-specs { margin-top:14px; }
        .spec-row { display:flex; justify-content:space-between; padding:6px 0; border-bottom:1px dashed #e5e7eb; }
        .detail-quality, .detail-warranty { margin-top:10px; color:#374151; }
        .detail-feedback { margin-top:20px; }
        .detail-feedback .stars { display:inline-flex; gap:6px; margin:6px 0 8px; }
        .detail-feedback .star { background:transparent; border:none; font-size:22px; cursor:pointer; color:#d1d5db; }
        .detail-feedback .star.active { color:#f59e0b; }
        .feedback-text { width:100%; min-height:70px; border:1px solid #e5e7eb; border-radius:8px; padding:10px; margin:6px 0 10px; }
        .submit-feedback-btn { background:#10b981; color:#fff; border:none; padding:10px 16px; border-radius:8px; cursor:pointer; }
        .feedback-item { 
            border-top:1px solid #eee; 
            padding:10px 0; 
            display:flex; 
            justify-content:space-between; 
            align-items:flex-start; 
            gap:12px;
        }
        .feedback-item .feedback-content { flex:1; }
        .feedback-rating-row { 
            display:flex; 
            align-items:center; 
            gap:8px; 
            margin-bottom:6px; 
        }
        .rating-stars { 
            color:#f59e0b; 
            font-size:16px; 
        }
        .rating-value { 
            color:#6b7280; 
            font-size:13px; 
            font-weight:500; 
        }
        .feedback-comment { 
            color:#374151; 
            font-size:14px; 
            line-height:1.5; 
            margin:6px 0; 
            padding:8px 0;
            word-wrap:break-word;
        }
        .delete-feedback-btn { 
            background:transparent; 
            border:none; 
            color:#ef4444; 
            cursor:pointer; 
            padding:4px 8px; 
            border-radius:4px; 
            transition:all 0.2s;
            opacity:0.7;
        }
        .delete-feedback-btn:hover { 
            background:#fee2e2; 
            opacity:1; 
            transform:scale(1.1);
        }
        .delete-feedback-btn:active { 
            transform:scale(0.95);
        }
        .feedback-filters { display:flex; gap:8px; margin-bottom:16px; padding-bottom:12px; border-bottom:1px solid #e5e7eb; }
        .ff-btn { padding:6px 14px; border:1px solid #d1d5db; background:#fff; border-radius:6px; cursor:pointer; font-size:13px; transition:all 0.2s; }
        .ff-btn:hover { background:#f3f4f6; border-color:#9ca3af; }
        .ff-btn.active { background:#4F46E5; color:#fff; border-color:#4F46E5; font-weight:500; }
        .ff-btn.active:hover { background:#4338ca; border-color:#4338ca; }
        @media (max-width: 768px) { .detail-body { grid-template-columns: 1fr; } }
        .badge-row{display:flex;gap:6px;margin-top:4px}
        .badge{display:inline-block;font-size:10px;padding:2px 6px;border-radius:999px;background:#fde68a;color:#92400e}
        .badge.bogo{background:#bbf7d0;color:#065f46}
        .product-card .card-rating{display:flex;align-items:center;gap:6px;margin-top:4px;font-size:12px;color:#6b7280}
        .product-card .card-rating .stars{color:#f59e0b;font-size:12px}
    `;
    document.head.appendChild(style);

    // Back button - ensure it works and also restore header functionality
    const backBtn = detail.querySelector('.back-to-list');
    if (backBtn) {
        // Remove any existing listeners by cloning
        const newBackBtn = backBtn.cloneNode(true);
        backBtn.parentNode.replaceChild(newBackBtn, backBtn);
        
        newBackBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            // Clear only the product detail, not the entire main content
            const main = document.querySelector('.main-content');
            const productDetail = main ? main.querySelector('.product-detail') : null;
            
            if (productDetail) {
                productDetail.remove();
            } else if (main) {
                // If no product detail found, clear main but recreate products-grid
                main.innerHTML = '<div class="products-grid"></div>';
            }
            
            // Immediately show products grid and navigation before rendering
            const productsGrid = document.querySelector('.products-grid');
            const mainNav = document.querySelector('.main-nav');
            
            if (productsGrid) {
                productsGrid.style.display = 'grid';
            } else if (main) {
                // Create products grid if it doesn't exist
                const newGrid = document.createElement('div');
                newGrid.className = 'products-grid';
                newGrid.style.display = 'grid';
                main.appendChild(newGrid);
            }
            
            if (mainNav) {
                mainNav.style.display = 'block';
            }
            
            // Restore products view with the correct category
            renderProducts(category);
            
            // Ensure header is visible and functional
            const header = document.querySelector('.header');
            if (header) {
                header.style.pointerEvents = 'auto';
                header.style.zIndex = '1000';
                header.style.position = 'relative';
            }
            
            // Scroll to top of page
            window.scrollTo({ top: 0, behavior: 'smooth' });
            
            // Re-setup buttons after going back
            setupMenuButton();
            setupCartButton();
        });
        
        // Also add event delegation as fallback
        newBackBtn.style.cursor = 'pointer';
        newBackBtn.setAttribute('role', 'button');
        newBackBtn.setAttribute('tabindex', '0');
        
        // Support Enter key on back button
        newBackBtn.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                newBackBtn.click();
            }
        });
    }

    // Add to cart from detail
    detail.querySelector('.detail-add-to-cart').addEventListener('click', () => {
        addProductToCart(product, 1);
    });

    // Load and render feedback
    function feedbackKey(name) { return `productFeedback:${name}`; }
    function getFeedback(name) {
        try { return JSON.parse(localStorage.getItem(feedbackKey(name)) || '[]'); } catch(e) { return []; }
    }
    function saveFeedback(name, entry) {
        const list = getFeedback(name);
        list.push(entry);
        localStorage.setItem(feedbackKey(name), JSON.stringify(list));
    }
    function deleteFeedback(name, index) {
        const list = getFeedback(name);
        if (index >= 0 && index < list.length) {
            list.splice(index, 1);
            localStorage.setItem(feedbackKey(name), JSON.stringify(list));
            return true;
        }
        return false;
    }
    function starsMarkup(n) { return '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5-n); }

    const listEl = detail.querySelector('.feedback-list');
    const summaryEl = detail.querySelector('.detail-rating-summary');
    // Filter controls
    const filterBar = document.createElement('div');
    filterBar.className = 'feedback-filters';
    filterBar.innerHTML = `
        <button data-filter="all" class="ff-btn active">All</button>
        <button data-filter="pos" class="ff-btn">Positive</button>
        <button data-filter="neg" class="ff-btn">Negative</button>
    `;
    detail.querySelector('.detail-feedback').insertBefore(filterBar, listEl);

    function simpleSentiment(text, rating) {
        if (!text) {
            // If no text, use rating to determine sentiment
            if (rating >= 4) return 'pos';
            if (rating <= 2) return 'neg';
            return 'neu';
        }
        const t = text.toLowerCase();
        
        // Expanded positive keywords
        const pos = ['good','great','love','excellent','amazing','nice','best','fast','perfect','awesome',
                    'wonderful','fantastic','outstanding','superb','brilliant','satisfied','happy','pleased',
                    'recommend','worth','quality','value','impressed','delighted','smooth','easy','helpful',
                    'beautiful','sturdy','durable','reliable','exceeded','expectations','highly','very good'];
        
        // Expanded negative keywords
        const neg = ['bad','poor','slow','broken','worst','hate','terrible','bug','issue','problem',
                    'disappointed','waste','money','regret','awful','horrible','useless','defective',
                    'damaged','faulty','cheap','low quality','not good','don\'t buy','avoid','complaint',
                    'return','refund','unhappy','unsatisfied','frustrated','error','mistake','wrong'];
        
        const ps = pos.some(w => t.includes(w));
        const ns = neg.some(w => t.includes(w));
        
        // If both positive and negative keywords found, use rating as tiebreaker
        if (ps && ns) {
            if (rating >= 4) return 'pos';
            if (rating <= 2) return 'neg';
            return 'neu';
        }
        
        if (ps && !ns) return 'pos';
        if (ns && !ps) return 'neg';
        
        // If no keywords match, use rating
        if (rating >= 4) return 'pos';
        if (rating <= 2) return 'neg';
        return 'neu';
    }

    let currentFilter = 'all';

    function renderFeedbackList() {
        const all = getFeedback(product.name);
        let needsUpdate = false;
        
        // Process and update sentiment for existing feedback if needed
        const processed = all.map(i => {
            // If sentiment is not set or is 'neu', recalculate it
            if (!i.sentiment || i.sentiment === 'neu') {
                const newSentiment = simpleSentiment(i.comment || '', i.rating || 0);
                if (i.sentiment !== newSentiment) {
                    i.sentiment = newSentiment;
                    needsUpdate = true;
                }
            }
            return i;
        });
        
        // Save updated sentiments back to localStorage if needed
        if (needsUpdate) {
            localStorage.setItem(feedbackKey(product.name), JSON.stringify(processed));
        }
        
        // Filter based on current filter
        const items = processed.filter(i => {
            if (currentFilter === 'all') return true;
            const sentiment = i.sentiment || simpleSentiment(i.comment || '', i.rating || 0);
            return sentiment === currentFilter;
        });
        
        if (!items.length) {
            const noFeedbackMsg = currentFilter === 'all' 
                ? '<p>No feedback yet. Be the first to review.</p>'
                : currentFilter === 'pos'
                ? '<p>No positive feedback found.</p>'
                : '<p>No negative feedback found.</p>';
            listEl.innerHTML = noFeedbackMsg;
            summaryEl.textContent = '';
            return;
        }
        
        let sum = 0;
        listEl.innerHTML = items.map((i, idx) => {
            sum += i.rating;
            const date = new Date(i.timestamp || Date.now()).toLocaleString();
            // Create a unique identifier for this feedback item
            const uniqueId = `${i.timestamp || Date.now()}_${i.rating}_${(i.comment || '').substring(0, 20)}`;
            return `<div class="feedback-item" data-id="${uniqueId}">
                <div class="feedback-content">
                    <div class="feedback-rating-row">
                        <span class="rating-stars">${starsMarkup(i.rating)}</span>
                        <span class="rating-value">${i.rating}/5</span>
                    </div>
                    ${i.comment && i.comment.trim() ? `<div class="feedback-comment">${i.comment.replace(/</g,'&lt;').replace(/\n/g, '<br>')}</div>` : '<div class="feedback-comment" style="color:#9ca3af;font-style:italic;">No comment provided</div>'}
                    <div class="feedback-date" style="color:#6b7280;font-size:12px;margin-top:4px;">${date}</div>
                </div>
                <button class="delete-feedback-btn" data-id="${uniqueId}" title="Delete this feedback">
                    <i class="fas fa-trash-alt"></i>
                </button>
            </div>`;
        }).join('');
        
        // Add delete button event listeners
        listEl.querySelectorAll('.delete-feedback-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const uniqueId = btn.getAttribute('data-id');
                // Find the feedback item in the all array by matching the unique identifier
                const indexToDelete = all.findIndex(f => {
                    const fId = `${f.timestamp || ''}_${f.rating}_${(f.comment || '').substring(0, 20)}`;
                    return fId === uniqueId;
                });
                
                if (indexToDelete !== -1 && confirm('Are you sure you want to delete this feedback?')) {
                    if (deleteFeedback(product.name, indexToDelete)) {
                        renderFeedbackList();
                    }
                }
            });
        });
        const avg = (sum / items.length).toFixed(1);
        summaryEl.innerHTML = `<strong>Rating:</strong> ${avg}/5 · ${starsMarkup(Math.round(avg))} (${items.length} ${items.length === 1 ? 'review' : 'reviews'})`;
    }
    renderFeedbackList();

    filterBar.querySelectorAll('.ff-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            filterBar.querySelectorAll('.ff-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.getAttribute('data-filter');
            renderFeedbackList();
        });
    });

    // Rating form logic
    const starButtons = detail.querySelectorAll('.feedback-form .star');
    const submitBtn = detail.querySelector('.submit-feedback-btn');
    const feedbackText = detail.querySelector('.feedback-text');
    let selectedRating = 0;
    function paint(r) { starButtons.forEach(b => b.classList.toggle('active', Number(b.dataset.value) <= r)); }
    starButtons.forEach(b => {
        b.addEventListener('click', () => { selectedRating = Number(b.dataset.value); paint(selectedRating); });
        b.addEventListener('mouseenter', () => paint(Number(b.dataset.value)));
    });
    const starsContainer = detail.querySelector('.feedback-form .stars');
    if (starsContainer) starsContainer.addEventListener('mouseleave', () => paint(selectedRating));
    submitBtn.addEventListener('click', () => {
        if (!selectedRating) return alert('Please select a rating.');
        const comment = (feedbackText.value||'').trim();
        // Calculate sentiment using both comment and rating
        const sentiment = simpleSentiment(comment, selectedRating);
        const entry = { rating: selectedRating, comment, timestamp: new Date().toISOString(), sentiment: sentiment };
        saveFeedback(product.name, entry);
        logEvent('review_submitted', { productName: product.name, rating: selectedRating, sentiment: entry.sentiment });
        selectedRating = 0; paint(0); feedbackText.value = '';
        renderFeedbackList();
    });
}

const navButtons = document.querySelectorAll('.nav-btn');
const navMap = {
    'Sales & Offers': 'offers',
    'Men Clothes': 'men-clothes',
    'Women Clothes': 'women-clothes',
    'Men Footwear': 'men-footwear',
    'Women Footwear': 'women-footwear',
    'Kids Section': 'kids',
    'Electronics': 'electronics'
};

navButtons.forEach(button => {
    button.addEventListener('click', () => {
        // Remove active class from all buttons
        navButtons.forEach(btn => btn.classList.remove('active'));
        // Add active class to clicked button
        button.classList.add('active');
        
        const text = button.innerText.replace(/^[^a-zA-Z]+/, '').trim();
        const key = navMap[text] || 'electronics';
        button.setAttribute('data-category', key);
        renderProducts(key);
    });
});

// Set initial active state for the first nav button
navButtons[0].classList.add('active');
navButtons[0].setAttribute('data-category', 'electronics');

renderProducts('electronics');

function addProductToCart(product, quantity) {
    const existing = cart.find(item => item.name === product.name);
    if (existing) {
        existing.quantity = quantity;
    } else {
        cart.push({ ...product, quantity });
    }
    updateCartCount();
    renderCartModal();
}

function updateProductInCart(product, quantity) {
    const existing = cart.find(item => item.name === product.name);
    if (existing) {
        existing.quantity = quantity;
    }
    updateCartCount();
    renderCartModal();
}

function removeProductFromCart(product) {
    cart = cart.filter(item => item.name !== product.name);
    updateCartCount();
    renderCartModal();
}

function updateCartCount() {
    const cartCountElement = document.querySelector('.cart-count');
    const total = cart.reduce((sum, item) => sum + item.quantity, 0);
    if (cartCountElement) {
        if (total === 0) {
            cartCountElement.style.display = 'none';
        } else {
            cartCountElement.style.display = 'block';
            cartCountElement.textContent = total;
        }
    }
}

function renderCartModal() {
    const cartItemsContainer = document.querySelector('.cart-items');
    const totalPriceElement = document.querySelector('.total-price');
    cartItemsContainer.innerHTML = '';

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
        totalPriceElement.textContent = '₹0.00';
        return;
    }

    let total = 0;
    // BOGO: buy one get one free (per product)
    cart.forEach((item, index) => {
        const chargeableQty = Math.ceil(item.quantity / 2); // 1,2->1; 3,4->2; etc.
        total += item.price * chargeableQty;
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <img src="${item.image}" alt="${item.name}">
            <div class="cart-item-details">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">₹${(item.price * chargeableQty).toFixed(2)} ${item.quantity>chargeableQty?`<span style='color:#059669'>(BOGO applied)</span>`:''}</div>
                <div class="quantity-controls">
                    <button class="quantity-btn decrease" data-index="${index}">-</button>
                    <span class="quantity">${item.quantity}</span>
                    <button class="quantity-btn increase" data-index="${index}">+</button>
                </div>
            </div>
            <button class="remove-item" data-index="${index}">
                <i class="fas fa-trash"></i>
            </button>
        `;
        cartItemsContainer.appendChild(cartItem);
    });

    // Apply global sale (e.g., 10% off everything) if enabled
    const globalSalePercent = 10; // change or toggle with a flag if needed
    const saleDiscount = Math.floor((globalSalePercent/100) * total);
    const subtotal = total;
    const payable = Math.max(0, subtotal - saleDiscount);

    totalPriceElement.textContent = `₹${payable.toFixed(2)}`;
    const saleBadge = document.createElement('div');
    saleBadge.style.cssText = 'margin-top:6px;color:#065f46;font-size:12px;';
    saleBadge.innerHTML = `Subtotal ₹${subtotal.toFixed(2)} — <strong>${globalSalePercent}% OFF SALE</strong> saved ₹${saleDiscount}`;
    totalPriceElement.parentElement.appendChild(saleBadge);

    // Remove all previous event listeners by re-rendering the container
    cartItemsContainer.querySelectorAll('.decrease').forEach(btn => {
        btn.addEventListener('click', function() {
            const idx = parseInt(this.getAttribute('data-index'));
            if (cart[idx].quantity > 1) {
                cart[idx].quantity--;
                updateProductCardQuantity(cart[idx]);
            } else {
                // Save product before removal for reset
                const removedProduct = { ...cart[idx] };
                cart.splice(idx, 1);
                resetProductCard(removedProduct);
            }
            updateCartCount();
            renderCartModal();
        });
    });
    cartItemsContainer.querySelectorAll('.increase').forEach(btn => {
        btn.addEventListener('click', function() {
            const idx = parseInt(this.getAttribute('data-index'));
            cart[idx].quantity++;
            updateProductCardQuantity(cart[idx]);
            updateCartCount();
            renderCartModal();
        });
    });
    cartItemsContainer.querySelectorAll('.remove-item').forEach(btn => {
        btn.addEventListener('click', function() {
            const idx = parseInt(this.getAttribute('data-index'));
            const removedItem = { ...cart[idx] };
            cart.splice(idx, 1);
            resetProductCard(removedItem);
            updateCartCount();
            renderCartModal();
        });
    });
}

function updateProductCardQuantity(product) {
    const productCards = document.querySelectorAll('.product-card');
    productCards.forEach(card => {
        const cardName = card.querySelector('h3').textContent;
        if (cardName === product.name) {
            const quantitySpan = card.querySelector('.quantity');
            const quantityControls = card.querySelector('.quantity-controls');
            const addToCartBtn = card.querySelector('.add-to-cart');
            if (quantitySpan && quantityControls && addToCartBtn) {
                if (product.quantity > 0) {
                    quantitySpan.textContent = product.quantity;
                    quantityControls.style.display = 'flex';
                    addToCartBtn.style.display = 'none';
                } else {
                    quantityControls.style.display = 'none';
                    addToCartBtn.style.display = 'block';
                }
            }
        }
    });
}

function resetProductCard(product) {
    const productCards = document.querySelectorAll('.product-card');
    productCards.forEach(card => {
        const cardName = card.querySelector('h3').textContent;
        if (cardName === product.name) {
            const quantityControls = card.querySelector('.quantity-controls');
            const addToCartBtn = card.querySelector('.add-to-cart');
            const quantitySpan = card.querySelector('.quantity');
            if (quantityControls && addToCartBtn && quantitySpan) {
                quantityControls.style.display = 'none';
                addToCartBtn.style.display = 'block';
                quantitySpan.textContent = 1;
            }
        }
    });
}

// Add search functionality
const searchInput = document.querySelector('.search-container input');
if (searchInput) {
searchInput.addEventListener('input', function(e) {
    const searchTerm = e.target.value.toLowerCase().trim();
    const currentCategory = document.querySelector('.nav-btn.active')?.getAttribute('data-category') || 'electronics';
    filterProducts(searchTerm, currentCategory);
});
    // Enter key support for search
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            searchInput.blur();
        }
    });
}

function filterProducts(searchTerm, category) {
    const grid = document.querySelector('.products-grid');
    const items = products[category] || [];
    
    if (searchTerm === '') {
        renderProducts(category);
        return;
    }

    const filteredItems = items.filter(item => 
        item.name.toLowerCase().includes(searchTerm)
    );

    grid.innerHTML = ''; // Clear previous products

    if (filteredItems.length === 0) {
        grid.innerHTML = '<p>No products found matching your search.</p>';
        return;
    }

    filteredItems.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <img src="${product.image}" alt="${product.name}">
            <h3>${product.name}</h3>
            <p class="price">₹${product.price.toFixed(2)}</p>
            <div class="quantity-controls" style="display:none;">
                <button class="quantity-btn decrease">-</button>
                <span class="quantity">1</span>
                <button class="quantity-btn increase">+</button>
            </div>
            <button class="add-to-cart">Add to Cart</button>
        `;
        grid.appendChild(card);

        // Add to Cart button logic
        const addToCartBtn = card.querySelector('.add-to-cart');
        const quantityControls = card.querySelector('.quantity-controls');
        const quantitySpan = card.querySelector('.quantity');
        let quantity = 1;

        addToCartBtn.addEventListener('click', () => {
            addToCartBtn.style.display = 'none';
            quantityControls.style.display = 'flex';
            addProductToCart(product, quantity);
        });

        // Increase quantity
        card.querySelector('.increase').addEventListener('click', () => {
            quantity++;
            quantitySpan.textContent = quantity;
            updateProductInCart(product, quantity);
        });

        // Decrease quantity
        card.querySelector('.decrease').addEventListener('click', () => {
            if (quantity > 1) {
                quantity--;
                quantitySpan.textContent = quantity;
                updateProductInCart(product, quantity);
            } else {
                // Remove from cart and reset controls
                quantity = 1;
                quantitySpan.textContent = quantity;
                quantityControls.style.display = 'none';
                addToCartBtn.style.display = 'block';
                removeProductFromCart(product);
            }
        });
    });
}

// Add payment section functions
function showPaymentSection() {
    // Hide all other sections
    hideAllSections();
    
    // Get cart total
    const cartTotal = document.querySelector('.total-price').textContent;
    
    // Create and show payment section
    const mainContent = document.querySelector('.main-content');
    const paymentSection = document.createElement('div');
    paymentSection.className = 'payment-section';
    paymentSection.innerHTML = `
        <div class="payment-header">
            <button class="back-to-products"><i class="fas fa-arrow-left"></i></button>
            <h2>Select Payment Method</h2>
        </div>
        <div class="order-amount">
            <h3>Order Total</h3>
            <p class="amount">${cartTotal}</p>
        </div>
        <div class="offers-section">
            <h3>Available Offers</h3>
            <ul class="offers-list">
                ${coupons.map(c => `<li><strong>${c.code}</strong> - ${c.description}${c.min ? ` (Min ₹${c.min})` : ''}</li>`).join('')}
            </ul>
            <div class="coupon-row">
                <input class="coupon-input" placeholder="Enter coupon code" />
                <button class="apply-coupon">Apply</button>
                <button class="remove-coupon" style="display:none;">Remove</button>
            </div>
            <div class="coupon-feedback" style="display:none;"></div>
        </div>
        <div class="payment-methods">
            <label class="payment-method">
                <input type="radio" name="payment" value="card">
                <div class="method-content">
                    <i class="fas fa-credit-card"></i>
                    <span>Credit/Debit Card</span>
                </div>
                <div class="payment-form-container"></div>
            </label>
            <label class="payment-method">
                <input type="radio" name="payment" value="upi">
                <div class="method-content">
                    <i class="fas fa-mobile-alt"></i>
                    <span>UPI Payment</span>
                </div>
                <div class="payment-form-container"></div>
            </label>
            <label class="payment-method">
                <input type="radio" name="payment" value="netbanking">
                <div class="method-content">
                    <i class="fas fa-university"></i>
                    <span>Net Banking</span>
                </div>
                <div class="payment-form-container"></div>
            </label>
            <label class="payment-method">
                <input type="radio" name="payment" value="wallet">
                <div class="method-content">
                    <i class="fas fa-wallet"></i>
                    <span>SpEEdO Wallet</span>
                </div>
                <div class="payment-form-container"></div>
            </label>
            <label class="payment-method">
                <input type="radio" name="payment" value="cod">
                <div class="method-content">
                    <i class="fas fa-money-bill-wave"></i>
                    <span>Cash on Delivery</span>
                </div>
                <div class="payment-form-container"></div>
            </label>
            <label class="payment-method">
                <input type="radio" name="payment" value="qr">
                <div class="method-content">
                    <i class="fas fa-qrcode"></i>
                    <span>QR Code Payment</span>
                </div>
                <div class="payment-form-container"></div>
            </label>
        </div>
    `;
    
    mainContent.appendChild(paymentSection);
    
    // Setup payment method selection
    setupPaymentMethodSelection();
    
    // Coupon handlers
    const applyBtn = paymentSection.querySelector('.apply-coupon');
    const removeBtn = paymentSection.querySelector('.remove-coupon');
    const input = paymentSection.querySelector('.coupon-input');
    const feedback = paymentSection.querySelector('.coupon-feedback');
    const amountEl = paymentSection.querySelector('.order-amount .amount');

    function refreshTotalsUI() {
        amountEl.textContent = getPayTotalFormatted();
        const payBtns = document.querySelectorAll('.submit-payment, .pay-now-card-btn');
        payBtns.forEach(btn => { if (btn && btn.innerHTML) btn.innerHTML = btn.innerHTML.replace(/₹[0-9.,]+/, getPayTotalFormatted()); });
    }

    applyBtn.addEventListener('click', () => {
        const code = (input.value || '').trim().toUpperCase();
        const found = coupons.find(c => c.code === code);
        const total = getCartTotal();
        if (!found) {
            feedback.style.display = 'block';
            feedback.style.color = '#b91c1c';
            feedback.textContent = 'Invalid coupon code';
            return;
        }
        const discount = computeDiscount(total, found);
        if (discount <= 0) {
            feedback.style.display = 'block';
            feedback.style.color = '#b91c1c';
            feedback.textContent = `Coupon not applicable. Minimum order ₹${found.min || 0}.`;
            return;
        }
        activeCoupon = found;
        feedback.style.display = 'block';
        feedback.style.color = '#065f46';
        feedback.textContent = `Applied ${found.code}. You saved ₹${discount}.`;
        removeBtn.style.display = 'inline-block';
        applyBtn.style.display = 'none';
        input.disabled = true;
        logEvent('coupon_applied', { code: found.code, discount });
        refreshTotalsUI();
    });

    removeBtn.addEventListener('click', () => {
        activeCoupon = null;
        feedback.style.display = 'none';
        input.disabled = false;
        applyBtn.style.display = 'inline-block';
        removeBtn.style.display = 'none';
        refreshTotalsUI();
    });

    // Add back button functionality
    const backBtn = paymentSection.querySelector('.back-to-products');
    backBtn.addEventListener('click', () => {
        paymentSection.remove();
        document.querySelector('.products-grid').style.display = 'block';
        document.querySelector('.main-nav').style.display = 'block';
    });
}

function setupPaymentMethodSelection() {
    const paymentMethods = document.querySelectorAll('input[name="payment"]');
    
    paymentMethods.forEach(method => {
        method.addEventListener('change', function() {
            // Hide all form containers first
            document.querySelectorAll('.payment-form-container').forEach(container => {
                container.style.display = 'none';
                container.innerHTML = '';
            });
            
            if (this.checked) {
                // Show the form for the selected payment method
                const container = this.closest('.payment-method').querySelector('.payment-form-container');
                container.style.display = 'block';
                
                // Generate the appropriate form based on the selected method
                if (this.value === 'upi') {
                    container.innerHTML = generateUPIForm();
                } else if (this.value === 'card') {
                    container.innerHTML = generateCardForm();
                } else if (this.value === 'wallet') {
                    container.innerHTML = generateWalletForm();
                } else if (this.value === 'netbanking') {
                    container.innerHTML = generateNetBankingForm();
                } else if (this.value === 'cod') {
                    container.innerHTML = generateCODConfirmation();
                } else if (this.value === 'qr') {
                    container.innerHTML = generateQRForm();
                    // Initialize QR code immediately after generating the form
                    const qrcodeElement = document.getElementById("qrcode");
                    if (qrcodeElement) {
                        const amount = document.querySelector('.total-price').textContent;
                        const orderId = generateOrderId();
                        const qrData = `upi://pay?pa=nsakshi091@oksbi&pn=SpEEdO&am=${amount.replace(/[^0-9.-]+/g,"")}&tr=${orderId}&cu=INR`;
                        
                        // Clear any existing QR code
                        qrcodeElement.innerHTML = '';
                        
                        // Create new QR code
                        new QRCode(qrcodeElement, {
                            text: qrData,
                            width: 250,
                            height: 250,
                            colorDark: "#000000",
                            colorLight: "#ffffff",
                            correctLevel: QRCode.CorrectLevel.H
                        });
                    }
                }
            }
        });
    });
}

// Form generator functions
function generateUPIForm() {
    return `
        <div class="payment-form">
            <div class="form-group">
                <label for="upi-id">UPI ID</label>
                <input type="text" id="upi-id" placeholder="yourname@upi" required>
            </div>
            <button class="submit-payment" onclick="processUPIPayment()">Pay Now</button>
        </div>
    `;
}

function generateCardForm() {
    return `
        <div class="payment-form">
            <div class="form-group">
                <label for="card-name">Name on Card</label>
                <input type="text" id="card-name" required>
            </div>
            <div class="form-group">
                <label for="card-number">Card Number</label>
                <input type="text" id="card-number" maxlength="19" required>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="expiry-date">Expiry Date</label>
                    <input type="text" id="expiry-date" placeholder="MM/YY" maxlength="5" required>
                </div>
                <div class="form-group">
                    <label for="cvv">CVV</label>
                    <input type="password" id="cvv" maxlength="4" required>
                </div>
            </div>
            <button class="submit-payment" onclick="processCardPayment()">Pay Now</button>
        </div>
    `;
}

function generateWalletForm() {
    return `
        <div class="payment-form">
            <div class="wallet-balance">
                <h3>Current Balance</h3>
                <p class="balance">₹${getWalletBalance()}</p>
            </div>
            <button class="submit-payment" onclick="processWalletPayment()">Pay from Wallet</button>
            <button class="add-money-wallet" onclick="showAddMoneyToWallet()">Add Money to Wallet</button>
        </div>
    `;
}

function generateNetBankingForm() {
    return `
        <div class="payment-form">
            <div class="form-group">
                <label for="bank-select">Select Bank</label>
                <select id="bank-select" required>
                    <option value="">Select your bank</option>
                    <option value="sbi">State Bank of India</option>
                    <option value="hdfc">HDFC Bank</option>
                    <option value="icici">ICICI Bank</option>
                    <option value="axis">Axis Bank</option>
                    <option value="kotak">Kotak Mahindra Bank</option>
                </select>
            </div>
            <button class="submit-payment" onclick="processNetBankingPayment()">Proceed to Net Banking</button>
        </div>
    `;
}

function generateCODConfirmation() {
    return `
        <div class="payment-form">
            <p class="cod-note">You will need to pay this amount in cash at the time of delivery.</p>
            <button class="submit-payment" onclick="processCODOrder()">Confirm Order</button>
        </div>
    `;
}

function generateQRForm() {
    const amount = document.querySelector('.total-price').textContent;
    const orderId = generateOrderId();
    const qrData = `upi://pay?pa=nsakshi091oksbi&pn=SpEEdO&am=${amount.replace(/[^0-9.-]+/g,"")}&tr=${orderId}&cu=INR`;
    
    return `
        <div class="payment-form">
            <div class="amount-display">
                <h3>Amount to Pay</h3>
                <p class="amount">${amount}</p>
            </div>
            <div class="qr-code-container">
                <div id="qrcode" style="width: 250px; height: 250px; margin: 0 auto; background: white; padding: 10px; border-radius: 5px;"></div>
                <p class="qr-instructions">Scan QR code with any UPI app to pay</p>
            </div>
            <div class="payment-details">
                <p><strong>Order ID:</strong> ${orderId}</p>
                <p><strong>Payment Status:</strong> <span class="payment-status">Waiting for payment</span></p>
            </div>
            <button class="submit-payment" onclick="processQRPayment()">I have paid</button>
        </div>
    `;
}

// Add this function to handle different payment methods
function handlePaymentMethod(method) {
    switch(method) {
        case 'card':
            showCardPayment();
            break;
        case 'upi':
            showUPIPayment();
            break;
        case 'netbanking':
            showNetBanking();
            break;
        case 'wallet':
            showWalletPayment();
            break;
        case 'cod':
            showCODConfirmation();
            break;
        case 'qr':
            showQRPayment();
            break;
    }
}

// Add event listener to checkout button
document.querySelector('.checkout-btn').addEventListener('click', () => {
    const cartModal = document.querySelector('.cart-modal');
    cartModal.style.display = 'none';
    showPaymentSection();
});

// Add payment handler functions
function showCardPayment() {
    const mainContent = document.querySelector('.main-content');
    const cardSection = document.createElement('div');
    cardSection.className = 'payment-form-section';
    cardSection.innerHTML = `
        <div class="payment-form-header">
            <button class="back-to-payment"><i class="fas fa-arrow-left"></i></button>
            <h2>Card Payment</h2>
        </div>
        <form id="cardPaymentForm" class="card-payment-form">
            <div class="form-group">
                <label for="cardName">Name on Card</label>
                <input type="text" id="cardName" required>
            </div>
            <div class="form-group">
                <label for="cardNumber">Card Number</label>
                <div class="card-input-group">
                    <input type="text" id="cardNumber" maxlength="19" required>
                    <i class="card-type-icon fas fa-credit-card"></i>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="expiryDate">Expiry Date</label>
                    <input type="text" id="expiryDate" placeholder="MM/YY" maxlength="5" required>
                </div>
                <div class="form-group">
                    <label for="cvv">CVV</label>
                    <input type="password" id="cvv" maxlength="4" required>
                </div>
            </div>
            <button type="submit" class="submit-payment">Pay ${getPayTotalFormatted()}</button>
        </form>
    `;

    mainContent.appendChild(cardSection);

    // Add event listeners
    const backBtn = cardSection.querySelector('.back-to-payment');
    backBtn.addEventListener('click', () => {
        cardSection.remove();
        showPaymentSection();
    });

    const form = cardSection.querySelector('#cardPaymentForm');
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        processCardPayment();
    });

    // Card number formatting
    const cardInput = cardSection.querySelector('#cardNumber');
    cardInput.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
        let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
        e.target.value = formattedValue;
    });

    // Expiry date formatting
    const expiryInput = cardSection.querySelector('#expiryDate');
    expiryInput.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length >= 2) {
            value = value.slice(0, 2) + '/' + value.slice(2);
        }
        e.target.value = value;
    });
}

function showUPIPayment() {
    const mainContent = document.querySelector('.main-content');
    const upiSection = document.createElement('div');
    upiSection.className = 'payment-form-section';
    upiSection.innerHTML = `
        <div class="payment-form-header">
            <button class="back-to-payment"><i class="fas fa-arrow-left"></i></button>
            <h2>UPI Payment</h2>
        </div>
        <div class="upi-payment-form">
            <div class="amount-display">
                <h3>Amount to Pay</h3>
                <p class="amount">${document.querySelector('.total-price').textContent}</p>
            </div>
            <div class="upi-input-section">
                <div class="form-group">
                    <label for="upiId">Enter UPI ID</label>
                    <input type="text" id="upiId" placeholder="username@upi" required>
                </div>
                <p class="upi-hint">Example: username@upi</p>
            </div>
            <button class="verify-upi" disabled>Verify & Pay</button>
        </div>
    `;

    mainContent.appendChild(upiSection);

    // Add event listeners
    const backBtn = upiSection.querySelector('.back-to-payment');
    backBtn.addEventListener('click', () => {
        upiSection.remove();
        showPaymentSection();
    });

    const upiInput = upiSection.querySelector('#upiId');
    const verifyBtn = upiSection.querySelector('.verify-upi');

    upiInput.addEventListener('input', () => {
        const upiPattern = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+$/;
        verifyBtn.disabled = !upiPattern.test(upiInput.value);
    });

    verifyBtn.addEventListener('click', () => {
        processUPIPayment(upiInput.value);
    });
}

function showWalletPayment() {
    const mainContent = document.querySelector('.main-content');
    const walletSection = document.createElement('div');
    walletSection.className = 'payment-form-section';
    walletSection.innerHTML = `
        <div class="payment-form-header">
            <button class="back-to-payment"><i class="fas fa-arrow-left"></i></button>
            <h2>Wallet Payment</h2>
        </div>
        <div class="wallet-payment-form">
            <div class="wallet-balance">
                <h3>Current Balance</h3>
                <p class="balance">₹${getWalletBalance()}</p>
            </div>
            <div class="amount-display">
                <h3>Amount to Pay</h3>
                <p class="amount">${document.querySelector('.total-price').textContent}</p>
            </div>
            <button class="pay-with-wallet">Pay from Wallet</button>
            <button class="add-money-wallet">Add Money to Wallet</button>
        </div>
    `;

    mainContent.appendChild(walletSection);

    // Add event listeners
    const backBtn = walletSection.querySelector('.back-to-payment');
    backBtn.addEventListener('click', () => {
        walletSection.remove();
        showPaymentSection();
    });

    const payBtn = walletSection.querySelector('.pay-with-wallet');
    payBtn.addEventListener('click', processWalletPayment);

    const addMoneyBtn = walletSection.querySelector('.add-money-wallet');
    addMoneyBtn.addEventListener('click', showAddMoneyToWallet);
}

function showCODConfirmation() {
    const mainContent = document.querySelector('.main-content');
    const codSection = document.createElement('div');
    codSection.className = 'payment-form-section';
    codSection.innerHTML = `
        <div class="payment-form-header">
            <button class="back-to-payment"><i class="fas fa-arrow-left"></i></button>
            <h2>Cash on Delivery</h2>
        </div>
        <div class="cod-confirmation">
            <div class="amount-display">
                <h3>Amount to Pay</h3>
                <p class="amount">${document.querySelector('.total-price').textContent}</p>
            </div>
            <p class="cod-note">You will need to pay this amount in cash at the time of delivery.</p>
            <button class="confirm-cod">Confirm Order</button>
        </div>
    `;

    mainContent.appendChild(codSection);

    // Add event listeners
    const backBtn = codSection.querySelector('.back-to-payment');
    backBtn.addEventListener('click', () => {
        codSection.remove();
        showPaymentSection();
    });

    const confirmBtn = codSection.querySelector('.confirm-cod');
    confirmBtn.addEventListener('click', processCODOrder);
}

function showQRPayment() {
    const mainContent = document.querySelector('.main-content');
    const qrSection = document.createElement('div');
    qrSection.className = 'payment-form-section';
    
    const amount = document.querySelector('.total-price').textContent;
    const orderId = generateOrderId();
    const qrData = `upi://pay?pa=nsakshi091@oksbi&pn=SpEEdO&am=${amount.replace(/[^0-9.-]+/g,"")}&tr=${orderId}&cu=INR`;
    
    qrSection.innerHTML = `
        <div class="payment-form-header">
            <button class="back-to-payment"><i class="fas fa-arrow-left"></i></button>
            <h2>QR Code Payment</h2>
        </div>
        <div class="qr-payment-form">
            <div class="amount-display">
                <h3>Amount to Pay</h3>
                <p class="amount">${amount}</p>
            </div>
            <div class="qr-code-container">
                <div id="qrcode" style="width: 250px; height: 250px; margin: 0 auto; background: white; padding: 10px; border-radius: 5px;"></div>
                <p class="qr-instructions">Scan QR code with any UPI app to pay</p>
            </div>
            <div class="payment-details">
                <p><strong>Order ID:</strong> ${orderId}</p>
                <p><strong>Payment Status:</strong> <span class="payment-status">Waiting for payment</span></p>
            </div>
            <button class="proceed-qr-payment" onclick="processQRPayment()">I have paid</button>
        </div>
    `;

    mainContent.appendChild(qrSection);

    // Add event listeners
    const backBtn = qrSection.querySelector('.back-to-payment');
    backBtn.addEventListener('click', () => {
        qrSection.remove();
        showPaymentSection();
    });

    // Initialize QR code immediately after adding to DOM
    const qrcodeElement = document.getElementById("qrcode");
    if (qrcodeElement) {
        // Clear any existing QR code
        qrcodeElement.innerHTML = '';
        
        // Create new QR code
        new QRCode(qrcodeElement, {
            text: qrData,
            width: 250,
            height: 250,
            colorDark: "#000000",
            colorLight: "#ffffff",
            correctLevel: QRCode.CorrectLevel.H
        });
    }
}

// Payment processing functions
function processCardPayment() {
    showProcessingPayment();
    setTimeout(() => {
        showPaymentSuccess('Card');
    }, 2000);
}

function processUPIPayment(upiId) {
    showProcessingPayment();
    setTimeout(() => {
        showPaymentSuccess('UPI');
    }, 2000);
}

function processWalletPayment() {
    const amount = parseFloat(document.querySelector('.total-price').textContent.replace('₹', ''));
    if (getWalletBalance() >= amount) {
        showProcessingPayment();
        updateWalletBalance(-amount);
        setTimeout(() => {
            showPaymentSuccess('Wallet');
            clearCart();
        }, 2000);
    } else {
        showError('Insufficient wallet balance');
    }
}

function showNetBanking() {
    const mainContent = document.querySelector('.main-content');
    const netBankingSection = document.createElement('div');
    netBankingSection.className = 'payment-form-section';
    netBankingSection.innerHTML = `
        <div class="payment-form-header">
            <button class="back-to-payment"><i class="fas fa-arrow-left"></i></button>
            <h2>Net Banking</h2>
        </div>
        <div class="netbanking-form">
            <div class="amount-display">
                <h3>Amount to Pay</h3>
                <p class="amount">${document.querySelector('.total-price').textContent}</p>
            </div>
            <div class="bank-selection">
                <div class="form-group">
                    <label for="bankSelect">Select Bank</label>
                    <select id="bankSelect" required>
                        <option value="">Select your bank</option>
                        <option value="sbi">State Bank of India</option>
                        <option value="hdfc">HDFC Bank</option>
                        <option value="icici">ICICI Bank</option>
                        <option value="axis">Axis Bank</option>
                        <option value="kotak">Kotak Mahindra Bank</option>
                    </select>
                </div>
            </div>
            <button class="proceed-netbanking" disabled>Proceed to Net Banking</button>
        </div>
    `;

    mainContent.appendChild(netBankingSection);

    // Add event listeners
    const backBtn = netBankingSection.querySelector('.back-to-payment');
    backBtn.addEventListener('click', () => {
        netBankingSection.remove();
        showPaymentSection();
    });

    const bankSelect = netBankingSection.querySelector('#bankSelect');
    const proceedBtn = netBankingSection.querySelector('.proceed-netbanking');

    bankSelect.addEventListener('change', () => {
        proceedBtn.disabled = !bankSelect.value;
    });

    proceedBtn.addEventListener('click', () => {
        processNetBankingPayment(bankSelect.value);
    });
}

function processNetBankingPayment(bankCode) {
    showProcessingPayment();
    setTimeout(() => {
        showPaymentSuccess('Net Banking');
    }, 2000);
}

function processCODOrder() {
    showProcessingPayment();
    setTimeout(() => {
        showOrderSuccess();
    }, 2000);
}

function processQRPayment() {
    showProcessingPayment();
    setTimeout(() => {
        showPaymentSuccess('QR Code');
        clearCart();
    }, 2000);
}

// Helper functions
function showProcessingPayment() {
    const mainContent = document.querySelector('.main-content');
    const processingSection = document.createElement('div');
    processingSection.className = 'processing-payment';
    processingSection.innerHTML = `
        <div class="processing-animation">
            <i class="fas fa-spinner fa-spin"></i>
        </div>
        <h2>Processing Payment</h2>
        <p>Please wait while we process your payment...</p>
    `;
    mainContent.innerHTML = '';
    mainContent.appendChild(processingSection);
}

function showPaymentSuccess(method) {
    const mainContent = document.querySelector('.main-content');
    const successSection = document.createElement('div');
    const orderId = generateOrderId();
    const amount = document.querySelector('.total-price').textContent;
    const currentDate = new Date().toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });

    successSection.className = 'payment-success';
    successSection.innerHTML = `
        <div class="success-content">
            <div class="success-icon">
                <i class="fas fa-check-circle"></i>
            </div>
            <h2>Payment Successful!</h2>
            <p>Your payment has been processed successfully using ${method}.</p>
            <div class="order-details">
                <div class="order-details-grid">
                    <div class="od-title">Order Details</div>
                    <div class="od-payment"><span>Payment Method:</span><strong>${method}</strong></div>
                    <div class="od-row"><span>Order ID:</span><strong>${orderId}</strong></div>
                    <div class="od-row"><span>Amount Paid:</span><strong>${amount}</strong></div>
                    <div class="od-row"><span>Date & Time:</span><span>${currentDate}</span></div>
                </div>
            </div>
            <div class="feedback-section">
                <h3>Rate your experience</h3>
                <div class="stars" role="radiogroup" aria-label="Rating">
                    <button class="star" data-value="1" aria-label="1 star" type="button">★</button>
                    <button class="star" data-value="2" aria-label="2 stars" type="button">★</button>
                    <button class="star" data-value="3" aria-label="3 stars" type="button">★</button>
                    <button class="star" data-value="4" aria-label="4 stars" type="button">★</button>
                    <button class="star" data-value="5" aria-label="5 stars" type="button">★</button>
                </div>
                <textarea class="feedback-text" rows="3" placeholder="Share your feedback (optional)"></textarea>
                <button class="submit-feedback-btn" type="button">Submit feedback</button>
                <p class="feedback-helper">Your feedback helps us improve.</p>
            </div>
            <button class="continue-shopping" onclick="window.location.reload()">Continue Shopping</button>
        </div>
    `;

    // Feedback wiring for dashboard success view
    (function() {
        const container = successSection;
        const starButtons = container.querySelectorAll('.feedback-section .star');
        const submitBtn = container.querySelector('.submit-feedback-btn');
        const feedbackText = container.querySelector('.feedback-text');
        let selectedRating = 0;

        function paintStars(rating) {
            starButtons.forEach((btn) => {
                const value = Number(btn.getAttribute('data-value'));
                if (value <= rating) {
                    btn.classList.add('active');
                } else {
                    btn.classList.remove('active');
                }
            });
        }

        starButtons.forEach((btn) => {
            btn.addEventListener('click', () => {
                selectedRating = Number(btn.getAttribute('data-value'));
                paintStars(selectedRating);
            });
            btn.addEventListener('mouseenter', () => {
                paintStars(Number(btn.getAttribute('data-value')));
            });
        });
        const starsContainer = container.querySelector('.feedback-section .stars');
        if (starsContainer) {
            starsContainer.addEventListener('mouseleave', () => paintStars(selectedRating));
        }

        if (submitBtn) {
            submitBtn.addEventListener('click', () => {
                if (selectedRating === 0) {
                    const existing = container.querySelector('.feedback-error');
                    if (!existing) {
                        const msg = document.createElement('div');
                        msg.className = 'feedback-error';
                        msg.textContent = 'Please select a rating.';
                        submitBtn.parentElement.insertBefore(msg, submitBtn);
                        setTimeout(() => msg.remove(), 2000);
                    }
                    return;
                }

                const entry = {
                    rating: selectedRating,
                    comment: (feedbackText && feedbackText.value ? feedbackText.value.trim() : ''),
                    timestamp: new Date().toISOString(),
                };

                try {
                    const key = 'paymentFeedback';
                    const prev = JSON.parse(localStorage.getItem(key) || '[]');
                    prev.push(entry);
                    localStorage.setItem(key, JSON.stringify(prev));
                } catch (e) {}

                const section = container.querySelector('.feedback-section');
                if (section) {
                    section.innerHTML = `
                        <div class="feedback-thanks">
                            <i class="fas fa-smile"></i>
                            <p>Thank you for your feedback!</p>
                        </div>
                    `;
                }
            });
        }
    })();

    // Add CSS for the success section
    const style = document.createElement('style');
    style.textContent = `
        .payment-success {
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
            background: #f8f9fa;
            padding: 20px;
        }
        .success-content {
            background: white;
            padding: 40px;
            border-radius: 15px;
            box-shadow: 0 4px 15px rgba(0,0,0,0.1);
            text-align: center;
            max-width: 500px;
            width: 100%;
        }
        .success-icon {
            color: #28a745;
            font-size: 64px;
            margin-bottom: 20px;
        }
        .success-content h2 {
            color: #28a745;
            margin-bottom: 15px;
            font-size: 24px;
        }
        .success-content p {
            color: #666;
            margin-bottom: 30px;
        }
        .order-details {
            background: #f8f9fa;
            padding: 20px;
            border-radius: 10px;
            margin: 20px 0;
            text-align: left;
            max-width: 100%;
        }
        .order-details-grid{display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:auto;gap:14px 32px;align-items:start}
        .od-title{grid-column:1/2;font-weight:700;color:#111827}
        .od-payment{grid-column:2/3;justify-self:end;color:#374151}
        .od-payment span{margin-right:6px;color:#666}
        .od-row{grid-column:1/3;display:grid;grid-template-columns:160px 1fr;gap:12px}
        .od-row span:first-child{color:#666}
        .od-row strong{color:#111827}
        .order-details h3 {
            color: #333;
            margin-bottom: 15px;
            font-size: 18px;
            text-align: left;
        }
        .order-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px}
        .order-header .pm-inline{font-size:14px;color:#374151}
        .order-header .pm-inline span{margin-right:6px;color:#666}
        .detail-row {
            display: grid;
            grid-template-columns: 160px 1fr;
            align-items: center;
            column-gap: 12px;
            padding: 10px 0;
            border-bottom: 1px solid #eee;
        }
        .detail-row:last-child {
            border-bottom: none;
        }
        .detail-row span:first-child {
            color: #666;
            font-weight: 500;
            min-width: 0;
        }
        .detail-row span:last-child {
            color: #333;
            font-weight: 600;
            text-align: left;
            max-width: 100%;
            word-break: break-word;
        }
        .continue-shopping {
            background: #007bff;
            color: white;
            border: none;
            padding: 12px 30px;
            border-radius: 25px;
            font-size: 16px;
            cursor: pointer;
            transition: background 0.3s ease;
            margin-top: 20px;
        }
        .continue-shopping:hover {
            background: #0056b3;
        }
        .feedback-section { margin-top: 16px; padding: 16px; border: 1px solid #eef0f4; border-radius: 12px; background: #f9fafb; text-align: left; }
        .feedback-section h3 { margin-bottom: 10px; font-size: 16px; color: #1f2937; }
        .feedback-section .stars { display: inline-flex; gap: 6px; margin-bottom: 10px; }
        .feedback-section .star { background: transparent; border: none; font-size: 22px; cursor: pointer; color: #d1d5db; transition: transform .1s ease, color .2s ease; }
        .feedback-section .star:hover { transform: translateY(-2px); }
        .feedback-section .star.active { color: #f59e0b; }
        .feedback-text { width: 100%; min-height: 70px; resize: vertical; padding: 10px; border-radius: 8px; border: 1px solid #e5e7eb; margin: 8px 0 12px; font-size: .95rem; }
        .submit-feedback-btn { background: #10b981; color: #fff; border: none; padding: 10px 16px; border-radius: 8px; cursor: pointer; font-weight: 600; }
        .submit-feedback-btn:hover { background: #0ea371; }
        .feedback-error { color: #b91c1c; margin-bottom: 8px; font-size: .9rem; }
        .feedback-thanks { display: flex; align-items: center; gap: 8px; color: #065f46; background: #ecfdf5; border: 1px solid #a7f3d0; padding: 10px 12px; border-radius: 8px; }
        .feedback-thanks i { color: #10b981; }
    `;
    document.head.appendChild(style);

    mainContent.innerHTML = '';
    mainContent.appendChild(successSection);
}

// Function to render wallet content
function renderWalletContent() {
    const mainContent = document.querySelector('.main-content');
    mainContent.innerHTML = `
        <div class="wallet-section">
            <div class="wallet-header">
                <h2>SpEEdO Wallet</h2>
            </div>
            <div class="wallet-balance-card">
                <div class="balance-info">
                    <h3>Available Balance</h3>
                    <p class="balance">₹${getWalletBalance()}</p>
                </div>
                <button class="add-money-btn" onclick="showAddMoneyModal()">Add Money</button>
            </div>
            <div class="transaction-history">
                <h3>Transaction History</h3>
                <div class="transactions-list">
                    <!-- Transactions will be added here -->
                </div>
            </div>
        </div>
    `;
}

// Function to show add money modal
function showAddMoneyModal() {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h2>Add Money to Wallet</h2>
                <button class="close-modal">&times;</button>
            </div>
            <div class="modal-body">
                <div class="form-group">
                    <label for="amount">Amount</label>
                    <div class="amount-input">
                        <span class="currency-symbol">₹</span>
                        <input type="number" id="amount" min="1" step="1" required>
                    </div>
                </div>
                <div class="quick-amounts">
                    <button class="amount-btn" data-amount="100">₹100</button>
                    <button class="amount-btn" data-amount="500">₹500</button>
                    <button class="amount-btn" data-amount="1000">₹1000</button>
                    <button class="amount-btn" data-amount="2000">₹2000</button>
                </div>
                <button class="add-money-btn" disabled>Add Money</button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    // Add event listeners
    const closeBtn = modal.querySelector('.close-modal');
    closeBtn.addEventListener('click', () => {
        modal.remove();
    });

    const amountInput = modal.querySelector('#amount');
    const addMoneyBtn = modal.querySelector('.add-money-btn');
    const quickAmountBtns = modal.querySelectorAll('.amount-btn');

    amountInput.addEventListener('input', () => {
        addMoneyBtn.disabled = !amountInput.value || amountInput.value <= 0;
    });

    quickAmountBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            amountInput.value = btn.dataset.amount;
            addMoneyBtn.disabled = false;
        });
    });

    addMoneyBtn.addEventListener('click', () => {
        const amount = parseFloat(amountInput.value);
        if (amount > 0) {
            updateWalletBalance(amount);
            modal.remove();
            showSuccess('Money added successfully!');
        }
    });

    // Enter key support for add money form
    amountInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !addMoneyBtn.disabled) {
            e.preventDefault();
            addMoneyBtn.click();
        }
    });

    // Escape key to close modal
    const escapeHandler = (e) => {
        if (e.key === 'Escape' && document.body.contains(modal)) {
            modal.remove();
            document.removeEventListener('keydown', escapeHandler);
        }
    };
    document.addEventListener('keydown', escapeHandler);
}

function updateDashboardWalletBalance() {
    const balanceElement = document.querySelector('.wallet-balance .balance');
    if (balanceElement) {
        balanceElement.textContent = '₹' + getWalletBalance();
    }
}

function updateCurrentBalanceBar() {
    const balanceElement = document.querySelector('.current-balance');
    if (balanceElement) {
        balanceElement.textContent = '₹' + getWalletBalance();
    }
}

document.addEventListener('DOMContentLoaded', updateCurrentBalanceBar);

const grid = document.querySelector('.products-grid');
grid.addEventListener('click', function(e) {
    const card = e.target.closest('.product-card');
    if (!card) return;

    const productName = card.querySelector('h3').textContent;
    const product = Object.values(products).flat().find(p => p.name === productName);

    if (e.target.classList.contains('add-to-cart')) {
        // ... handle add to cart
    }
    if (e.target.classList.contains('increase')) {
        // ... handle increase
    }
    if (e.target.classList.contains('decrease')) {
        // ... handle decrease
    }
});

document.addEventListener('DOMContentLoaded', function() {
    // Initialize wallet data
    walletData = JSON.parse(localStorage.getItem('walletData')) || {
        balance: 0,
        transactions: []
    };

    // Add event listener for the static add money button
    const staticAddMoneyBtn = document.querySelector('.add-money-btn');
    if (staticAddMoneyBtn) {
        staticAddMoneyBtn.addEventListener('click', showAddMoneyModal);
    }

    // Add event listener for the menu option
    const walletMenuOption = document.querySelector('.menu-option:nth-child(5)');
    if (walletMenuOption) {
        walletMenuOption.addEventListener('click', function() {
            document.querySelector('.wallet-modal').style.display = 'block';
            document.querySelector('.products-grid').style.display = 'none';
            document.querySelector('.main-nav').style.display = 'none';
            renderWalletContent();
        });
    }
});

// Function to render order management content
function renderOrderManagement() {
    const orderManagementContent = document.querySelector('.order-management-content');
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    let orderHTML = `
        <div class="order-management-header" style="display: flex; align-items: center; gap: 12px; margin-bottom: 24px;">
            <button class="back-to-products order-back-arrow" style="background: none; border: none; font-size: 1.8rem; color: #4F46E5; cursor: pointer; display: flex; align-items: center; padding-right: 8px;">
                <i class="fas fa-arrow-left"></i>
            </button>
            <h2 style="margin: 0; font-size: 2rem; font-weight: 700; color: #222;">Order Management</h2>
        </div>
        <div class="order-filters" style="display: flex; gap: 10px; margin-bottom: 20px; flex-wrap: wrap;">
            <button class="filter-btn active" data-filter="all">All Orders</button>
            <button class="filter-btn" data-filter="Processing">Processing Orders</button>
            <button class="filter-btn" data-filter="Shipped">Shipped Orders</button>
            <button class="filter-btn" data-filter="Delivered">Delivered Orders</button>
            <button class="filter-btn" data-filter="Cancelled">Cancelled Orders</button>
        </div>
    `;

    if (orders.length === 0) {
        orderHTML += '<p>No orders found.</p>';
    } else {
        orderHTML += '<div class="orders-list">';
        orders.forEach((order, idx) => {
            orderHTML += `
                <div class="order-item" data-status="${order.status}">
                <div class="order-info">
                    <span class="order-id">Order #${order.id}</span>
                        <span class="order-date">${new Date(order.date).toLocaleDateString()} ${order.time || ''}</span>
                    <span class="order-status ${order.status.toLowerCase()}">${order.status}</span>
            </div>
            <div class="order-items">
                ${order.items.map(item => `
                            <div class="item-row">
                                <span>${item.name}</span>
                                <span>Qty: ${item.quantity}</span>
                                <span>${formatCurrency(item.price * item.quantity)}</span>
                    </div>
                `).join('')}
            </div>
            <div class="order-summary">
                        <span><i class="fas fa-map-marker-alt"></i> ${order.shippingAddress}</span>
                        <span class="total-amount">Total: ${formatCurrency(order.total)}</span>
                </div>
                    <div class="order-payment-method" style="margin: 8px 0 0 0; color: #666; font-size: 1rem;">
                        <strong>Payment Method:</strong> ${order.paymentMethod}
                </div>
                    <div class="order-actions">
                        ${order.status === 'Processing' ? `<button class="cancel-order-btn" data-idx="${idx}">Cancel Order</button>` : ''}
            </div>
        </div>
            `;
        });
        orderHTML += '</div>';
    }
    orderManagementContent.innerHTML = orderHTML;
    orderManagementContent.style.display = 'block';

    // Add event listeners for filter buttons
    const filterButtons = orderManagementContent.querySelectorAll('.filter-btn');
    const orderItems = orderManagementContent.querySelectorAll('.order-item');

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Remove active class from all buttons
            filterButtons.forEach(btn => btn.classList.remove('active'));
            // Add active class to clicked button
            button.classList.add('active');

            const filter = button.getAttribute('data-filter');
            
            // Show/hide orders based on filter
            orderItems.forEach(item => {
                if (filter === 'all' || item.getAttribute('data-status') === filter) {
                    item.style.display = 'block';
                } else {
                    item.style.display = 'none';
                }
            });
        });
    });

    // Set default view to Processing orders
    const processingBtn = orderManagementContent.querySelector('[data-filter="Processing"]');
    if (processingBtn) {
        processingBtn.click();
    }
    
    // Add event listeners for cancel buttons
    orderManagementContent.querySelectorAll('.cancel-order-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const idx = this.getAttribute('data-idx');
            cancelOrder(idx);
        });
    });

    const backBtn = orderManagementContent.querySelector('.order-back-arrow');
    if (backBtn) {
        backBtn.onclick = function() {
            hideAllSections();
            document.querySelector('.products-grid').style.display = 'block';
            document.querySelector('.main-nav').style.display = 'block';
        };
    }
}

function cancelOrder(idx) {
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    if (orders[idx] && orders[idx].status === 'Processing') {
        showCancelConfirmModal(() => {
            // Refund to wallet if payment method was Wallet
            if (orders[idx].paymentMethod === 'Wallet') {
                let walletData = JSON.parse(localStorage.getItem('walletData')) || { balance: 0, transactions: [] };
                walletData.balance += orders[idx].total;
                walletData.transactions.unshift({
                    id: generateTransactionId(),
                    type: 'credit',
                    amount: orders[idx].total,
                    date: new Date().toISOString(),
                    description: `Refund for cancelled order #${orders[idx].id}`
                });
                localStorage.setItem('walletData', JSON.stringify(walletData));
                // Update walletData variable in JS
                window.walletData = walletData;
                // If transaction history section is visible, re-render it
                const transactionHistoryContent = document.querySelector('.transaction-history-content');
                if (transactionHistoryContent && typeof renderWalletContent === 'function') {
                    renderWalletContent();
                }
                showCancelOrderMessage('Order has been cancelled and amount refunded to your wallet.');
            } else {
                showCancelOrderMessage('Order has been cancelled successfully.');
            }
            orders[idx].status = 'Cancelled';
            localStorage.setItem('orders', JSON.stringify(orders));
            renderOrderManagement();
        });
    }
}

function showCancelConfirmModal(onConfirm) {
    // Remove any existing modal
    const existing = document.querySelector('.custom-cancel-modal');
    if (existing) existing.remove();

    // Create modal
    const modal = document.createElement('div');
    modal.className = 'custom-cancel-modal';
    modal.innerHTML = `
        <div class="custom-cancel-modal-content">
            <i class="fas fa-exclamation-triangle"></i>
            <p>Are you sure you want to cancel this order?</p>
            <div class="custom-cancel-modal-actions">
                <button class="custom-cancel-confirm">Yes, Cancel</button>
                <button class="custom-cancel-close">No</button>
                    </div>
        </div>
    `;
    document.body.appendChild(modal);

    // Style (for attractiveness)
    Object.assign(modal.style, {
        position: 'fixed',
        top: 0, left: 0, right: 0, bottom: 0,
        background: 'rgba(0,0,0,0.3)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 4000
    });
    const content = modal.querySelector('.custom-cancel-modal-content');
    Object.assign(content.style, {
        background: '#fff',
        padding: '32px 24px',
        borderRadius: '16px',
        boxShadow: '0 4px 24px rgba(0,0,0,0.15)',
        textAlign: 'center',
        minWidth: '320px',
        maxWidth: '90vw',
        animation: 'modalSlideIn 0.3s ease'
    });
    const icon = content.querySelector('i');
    icon.style.color = '#eab308';
    icon.style.fontSize = '2.5rem';
    icon.style.marginBottom = '12px';
    content.querySelector('p').style.margin = '16px 0 24px 0';
    content.querySelector('p').style.fontSize = '1.15rem';
    const actions = content.querySelector('.custom-cancel-modal-actions');
    actions.style.display = 'flex';
    actions.style.justifyContent = 'center';
    actions.style.gap = '18px';
    // Button styles
    const confirmBtn = content.querySelector('.custom-cancel-confirm');
    const closeBtn = content.querySelector('.custom-cancel-close');
    Object.assign(confirmBtn.style, {
        background: '#e74c3c',
        color: '#fff',
        border: 'none',
        borderRadius: '8px',
        padding: '10px 28px',
        fontSize: '1.1rem',
        fontWeight: 'bold',
        cursor: 'pointer',
        boxShadow: '0 2px 8px rgba(231,76,60,0.08)',
        transition: 'background 0.2s'
    });
    Object.assign(closeBtn.style, {
        background: '#f3f4f6',
        color: '#333',
        border: 'none',
        borderRadius: '8px',
        padding: '10px 28px',
        fontSize: '1.1rem',
        fontWeight: 'bold',
        cursor: 'pointer',
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
        transition: 'background 0.2s'
    });
    confirmBtn.onmouseover = () => confirmBtn.style.background = '#c0392b';
    confirmBtn.onmouseout = () => confirmBtn.style.background = '#e74c3c';
    closeBtn.onmouseover = () => closeBtn.style.background = '#e5e7eb';
    closeBtn.onmouseout = () => closeBtn.style.background = '#f3f4f6';

    // Button events
    confirmBtn.onclick = () => {
        modal.remove();
        onConfirm();
    };
    closeBtn.onclick = () => {
        modal.remove();
    };
}

function showCancelOrderMessage(message) {
    // Remove any existing message
    const existing = document.querySelector('.cancel-order-message');
    if (existing) existing.remove();
    // Create message box
    const msgBox = document.createElement('div');
    msgBox.className = 'cancel-order-message';
    msgBox.innerHTML = `
        <div class="cancel-order-content">
            <i class="fas fa-info-circle"></i>
            <span>${message}</span>
        </div>
    `;
    // Style the message box
    msgBox.style.position = 'fixed';
    msgBox.style.top = '30px';
    msgBox.style.left = '50%';
    msgBox.style.transform = 'translateX(-50%)';
    msgBox.style.background = '#fff3e0';
    msgBox.style.color = '#b26a00';
    msgBox.style.padding = '16px 32px';
    msgBox.style.borderRadius = '8px';
    msgBox.style.boxShadow = '0 2px 8px rgba(0,0,0,0.12)';
    msgBox.style.fontSize = '1.1rem';
    msgBox.style.zIndex = '3000';
    msgBox.style.display = 'flex';
    msgBox.style.alignItems = 'center';
    msgBox.style.gap = '12px';
    document.body.appendChild(msgBox);
    setTimeout(() => {
        msgBox.remove();
    }, 2500);
}

// Add event listener for the Order Management menu option
const orderManagementOption = document.querySelector('.menu-option:nth-child(3)');
if (orderManagementOption) {
    orderManagementOption.addEventListener('click', function() {
        renderOrderManagement();
    });
}

// Function to render customer support content
function renderCustomerSupport() {
    hideAllSections();
    document.querySelector('.support-content').style.display = 'block';
    document.querySelector('.main-nav').style.display = 'block';

    // Set initial active tab
    document.querySelector('.support-tab[data-tab="contact"]').classList.add('active');
    document.querySelector('.support-section[data-section="contact"]').classList.add('active');

    // Tab switching functionality
    document.querySelectorAll('.support-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            // Remove active class from all tabs and sections
            document.querySelectorAll('.support-tab').forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.support-section').forEach(s => s.classList.remove('active'));
            
            // Add active class to clicked tab and corresponding section
            tab.classList.add('active');
            const section = document.querySelector(`.support-section[data-section="${tab.dataset.tab}"]`);
            section.classList.add('active');
        });
    });

    // Contact form submission
    const contactForm = document.getElementById('supportForm');
    if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(contactForm);
        const data = Object.fromEntries(formData.entries());
        
        // Here you would typically send the data to your server
        console.log('Form submitted:', data);
        
        // Show success message
        alert('Thank you for your message! We will get back to you soon.');
        contactForm.reset();
    });

        // Enter key navigation for support form
        const nameInput = contactForm.querySelector('#name');
        const emailInput = contactForm.querySelector('#email');
        const subjectSelect = contactForm.querySelector('#subject');
        const messageTextarea = contactForm.querySelector('#message');

        if (nameInput) {
            nameInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    emailInput?.focus();
                }
            });
        }

        if (emailInput) {
            emailInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    subjectSelect?.focus();
                }
            });
        }

        if (subjectSelect) {
            subjectSelect.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    messageTextarea?.focus();
                }
            });
        }

        if (messageTextarea) {
            messageTextarea.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' && e.ctrlKey) {
                    e.preventDefault();
                    contactForm.dispatchEvent(new Event('submit'));
                }
            });
        }
    }

    // Chat functionality
    const chatInput = document.getElementById('chatInput');
    const sendMessageBtn = document.getElementById('sendMessage');
    const chatMessages = document.querySelector('.chat-messages');

    function addMessage(message, isUser = false) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `chat-message ${isUser ? 'user' : 'bot'}`;
        messageDiv.textContent = message;
        chatMessages.appendChild(messageDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    // Initial bot message
    addMessage('Hello! How can I help you today?');

    function handleChatMessage() {
        const message = chatInput.value.trim();
        if (message) {
            addMessage(message, true);
            chatInput.value = '';
            
            // Simulate bot response
            setTimeout(() => {
                addMessage('Thank you for your message. Our support team will get back to you shortly.');
            }, 1000);
        }
    }

    sendMessageBtn.addEventListener('click', handleChatMessage);
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleChatMessage();
        }
    });

    // FAQ functionality
    document.querySelectorAll('.faq-question').forEach(question => {
        question.addEventListener('click', () => {
            const faqItem = question.parentElement;
            faqItem.classList.toggle('active');
        });
    });

    // Back to products button
    document.querySelector('.back-to-products').addEventListener('click', () => {
        document.querySelector('.support-content').style.display = 'none';
        document.querySelector('.products-section').style.display = 'block';
    });
}

// Function to render address content
function renderAddressContent() {
    hideAllSections();
    const addressContent = document.querySelector('.address-content');
    if (!addressContent) return;

    addressContent.style.display = 'block';
    document.querySelector('.main-nav').style.display = 'block';

    const addressesHtml = userData.addresses.map((address, index) => `
        <div class="address-card">
            <div class="address-header">
                <h3>${address.type}</h3>
                ${address.isDefault ? '<span class="default-badge">Default</span>' : ''}
            </div>
            <div class="address-details">
                <p><i class="fas fa-user"></i> ${address.name}</p>
                <p><i class="fas fa-phone"></i> ${address.phone}</p>
                <p><i class="fas fa-map-marker-alt"></i> ${address.address}</p>
                <p><i class="fas fa-city"></i> ${address.city}, ${address.state} - ${address.pincode}</p>
            </div>
            <div class="address-actions">
                <button onclick="showEditAddressModal(${index})" title="Edit">
                    <i class="fas fa-edit"></i>
                </button>
                <button onclick="deleteAddress(${index})" title="Delete">
                    <i class="fas fa-trash"></i>
                </button>
                ${!address.isDefault ? `
                    <button onclick="setDefaultAddress(${index})" title="Set as Default">
                        <i class="fas fa-star"></i>
                    </button>
                ` : ''}
            </div>
        </div>
    `).join('');

    addressContent.innerHTML = `
        <div class="address-header">
            <button class="back-to-products"><i class="fas fa-arrow-left"></i></button>
            <h2>Manage Addresses</h2>
            <button class="add-address-btn" onclick="showAddAddressModal()">
                <i class="fas fa-plus"></i> Add New Address
            </button>
        </div>
        <div class="address-container">
            ${addressesHtml || '<p class="no-addresses">No addresses found. Add your first address.</p>'}
        </div>
    `;

    // Add event listeners
    const backBtn = addressContent.querySelector('.back-to-products');
    if (backBtn) {
        backBtn.addEventListener('click', () => {
            hideAllSections();
            document.querySelector('.products-grid').style.display = 'block';
            document.querySelector('.main-nav').style.display = 'block';
        });
    }

    const addAddressBtn = addressContent.querySelector('.add-address-btn');
    if (addAddressBtn) {
        addAddressBtn.addEventListener('click', showAddAddressModal);
    }
}

// Address Management Functions
function saveAddressesToLocalStorage() {
    localStorage.setItem('userAddresses', JSON.stringify(userData.addresses));
}

function loadAddressesFromLocalStorage() {
    const savedAddresses = localStorage.getItem('userAddresses');
    if (savedAddresses) {
        userData.addresses = JSON.parse(savedAddresses);
    }
}

function deleteAddress(index) {
    if (confirm('Are you sure you want to delete this address?')) {
        userData.addresses.splice(index, 1);
        saveAddressesToLocalStorage();
        renderAddressContent();
    }
}

function setDefaultAddress(index) {
    userData.addresses.forEach((address, i) => {
        address.isDefault = (i === index);
    });
    saveAddressesToLocalStorage();
    renderAddressContent();
}

function showAddAddressModal() {
    const modal = document.getElementById('addAddressModal');
    if (!modal) return;

    const form = modal.querySelector('form');
    form.reset();
    form.dataset.mode = 'add';
    modal.style.display = 'block';

    // Add close button event listener
    const closeBtn = modal.querySelector('.close-modal');
    if (closeBtn) {
        closeBtn.onclick = function() {
            modal.style.display = 'none';
        };
    }

    // Close modal when clicking outside
    window.onclick = function(event) {
        if (event.target == modal) {
            modal.style.display = 'none';
        }
    };
}

function showEditAddressModal(index) {
    const modal = document.getElementById('addAddressModal');
    if (!modal) return;

    const address = userData.addresses[index];
    const form = modal.querySelector('form');
    
    form.dataset.mode = 'edit';
    form.dataset.index = index;
    
    form.querySelector('#addressType').value = address.type;
    form.querySelector('#name').value = address.name;
    form.querySelector('#phone').value = address.phone;
    form.querySelector('#address').value = address.address;
    form.querySelector('#city').value = address.city;
    form.querySelector('#state').value = address.state;
    form.querySelector('#pincode').value = address.pincode;
    form.querySelector('#isDefault').checked = address.isDefault;
    
    modal.style.display = 'block';

    // Add close button event listener
    const closeBtn = modal.querySelector('.close-modal');
    if (closeBtn) {
        closeBtn.onclick = function() {
            modal.style.display = 'none';
        };
    }

    // Close modal when clicking outside
    window.onclick = function(event) {
        if (event.target == modal) {
            modal.style.display = 'none';
        }
    };
}

function handleAddressFormSubmit(event) {
    event.preventDefault();
    const form = event.target;
    const mode = form.dataset.mode;
    const addressData = {
            type: form.querySelector('#addressType').value,
            name: form.querySelector('#name').value,
            phone: form.querySelector('#phone').value,
            address: form.querySelector('#address').value,
            city: form.querySelector('#city').value,
            state: form.querySelector('#state').value,
            pincode: form.querySelector('#pincode').value,
            isDefault: form.querySelector('#isDefault').checked
        };

    if (mode === 'add') {
        userData.addresses.push(addressData);
    } else {
        const index = parseInt(form.dataset.index);
        userData.addresses[index] = addressData;
    }

    saveAddressesToLocalStorage();
        renderAddressContent();
    
    const modal = document.getElementById('addAddressModal');
    modal.style.display = 'none';
}

// Initialize address functionality
document.addEventListener('DOMContentLoaded', () => {
    loadAddressesFromLocalStorage();
    
    const addressForm = document.querySelector('#addAddressModal form');
    if (addressForm) {
        addressForm.addEventListener('submit', handleAddressFormSubmit);

        // Enter key navigation for address form
        const addressType = addressForm.querySelector('#addressType');
        const nameInput = addressForm.querySelector('#name');
        const phoneInput = addressForm.querySelector('#phone');
        const addressTextarea = addressForm.querySelector('#address');
        const cityInput = addressForm.querySelector('#city');
        const stateInput = addressForm.querySelector('#state');
        const pincodeInput = addressForm.querySelector('#pincode');

        if (addressType) {
            addressType.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    nameInput?.focus();
                }
            });
        }

        if (nameInput) {
            nameInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    phoneInput?.focus();
                }
            });
        }

        if (phoneInput) {
            phoneInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    addressTextarea?.focus();
                }
            });
        }

        if (addressTextarea) {
            addressTextarea.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    cityInput?.focus();
                }
            });
        }

        if (cityInput) {
            cityInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    stateInput?.focus();
                }
            });
        }

        if (stateInput) {
            stateInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    pincodeInput?.focus();
                }
            });
        }

        if (pincodeInput) {
            pincodeInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    addressForm.dispatchEvent(new Event('submit'));
                }
            });
        }
    }

    const closeModal = document.querySelector('#addAddressModal .close-modal');
    if (closeModal) {
        closeModal.addEventListener('click', () => {
            document.getElementById('addAddressModal').style.display = 'none';
        });
    }

    // Escape key to close address modal
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const addressModal = document.getElementById('addAddressModal');
            if (addressModal && addressModal.style.display === 'block') {
                addressModal.style.display = 'none';
            }
        }
    });
});

// Function to update profile section with current user data
function updateProfileSection() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (currentUser) {
        userData.profile.username = currentUser.userName;
        userData.profile.age = currentUser.userAge;
        userData.profile.phone = currentUser.mobile;
        
        // Update profile display
        const profileContent = document.querySelector('.profile-content');
        if (profileContent) {
            profileContent.innerHTML = `
                <h2>Profile Information</h2>
                <div class="profile-info">
                    <p><strong>Username:</strong> ${userData.profile.username}</p>
                    <p><strong>Age:</strong> ${userData.profile.age}</p>
                    <p><strong>Phone:</strong> ${userData.profile.phone}</p>
                </div>
            `;
        }
    }
}

// Call updateProfileSection when the page loads
document.addEventListener('DOMContentLoaded', () => {
    updateProfileSection();
    // ... existing code ...
});

// ... existing code ...

// ... existing code ...

// Initialize dashboard data
function initializeDashboard() {
    // Load user data from localStorage
    const savedUserData = localStorage.getItem('userData');
    if (savedUserData) {
        userData = JSON.parse(savedUserData);
    } else {
        // Initialize with default values if no data exists
        userData = {
            totalOrders: 0,
            totalPurchases: 0,
            recentOrders: []
        };
        saveUserData();
    }
}

// Save user data to localStorage
function saveUserData() {
    localStorage.setItem('userData', JSON.stringify(userData));
}

// Render dashboard content
function renderDashboard() {
    const dashboardContent = document.querySelector('.dashboard-content');
    if (!dashboardContent) return;

    // Generate recent orders HTML
    let ordersHtml = '';
    if (userData.recentOrders && userData.recentOrders.length > 0) {
        ordersHtml = `
            <div class="recent-orders">
                <h3>Recent Orders</h3>
                <div class="orders-list">
                    ${userData.recentOrders.map(order => `
                        <div class="order-item">
                            <div class="order-info">
                                <span class="order-id">Order #${order.id}</span>
                                <span class="order-date">${order.date}</span>
                                <span class="order-status ${order.status.toLowerCase()}">${order.status}</span>
                            </div>
                            <div class="order-details">
                                <p>${order.items} items</p>
                                <p>Total: ${formatCurrency(order.total)}</p>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    } else {
        ordersHtml = `
            <div class="recent-orders">
                <h3>Recent Orders</h3>
                <p class="no-orders">No recent orders found</p>
            </div>
        `;
    }

    // Update dashboard content
    dashboardContent.innerHTML = `
        <div class="dashboard-header">
            <button class="back-to-products"><i class="fas fa-arrow-left"></i></button>
            <h2>Dashboard</h2>
        </div>
        <div class="dashboard-stats">
            <div class="stat-card">
                <i class="fas fa-shopping-bag"></i>
                <div class="stat-info">
                    <h3>Total Orders</h3>
                    <p>${userData.totalOrders}</p>
                </div>
            </div>
            <div class="stat-card">
                <i class="fas fa-dollar-sign"></i>
                <div class="stat-info">
                    <h3>Total Purchases</h3>
                    <p>${formatCurrency(userData.totalPurchases)}</p>
                </div>
            </div>
        </div>
        ${ordersHtml}
    `;

    // Show dashboard and hide other sections
    hideAllSections();
    dashboardContent.style.display = 'block';
    document.querySelector('.main-nav').style.display = 'none';

    // Add back button event
    const backBtn = dashboardContent.querySelector('.back-to-products');
    if (backBtn) {
        backBtn.onclick = function() {
            hideAllSections();
            document.querySelector('.products-grid').style.display = 'block';
            document.querySelector('.main-nav').style.display = 'block';
        };
    }
}

// Update dashboard stats
function updateDashboardStats() {
    const statCards = document.querySelectorAll('.stat-card');
    if (statCards.length > 0) {
        statCards[0].querySelector('p').textContent = userData.totalOrders;
        statCards[1].querySelector('p').textContent = formatCurrency(userData.totalPurchases);
    }
}

// Initialize dashboard on page load
document.addEventListener('DOMContentLoaded', function() {
    initializeDashboard();
    
    // Add dashboard menu option click handler
    const dashboardOption = document.querySelector('.menu-option:nth-child(1)');
    if (dashboardOption) {
        dashboardOption.onclick = function() {
            renderDashboard();
        };
    }
});

// ... existing code ...