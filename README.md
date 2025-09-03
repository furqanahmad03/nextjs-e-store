# 🛒 NextJS E-Store

A modern, full-featured e-commerce platform built with Next.js 14, featuring S3-based data storage, multi-language support, and comprehensive order management.

## ✨ Features

### 🛍️ **E-Commerce Core**
- **Product Catalog** - Browse, search, and filter products
- **Shopping Cart** - Add/remove items, quantity management
- **Checkout Process** - Complete order placement with multiple payment methods
- **Order Management** - Track orders, cancel, and return functionality
- **User Accounts** - Profile management, order history, wishlist

### 🌐 **Multi-Language Support**
- **3 Languages** - English, Spanish, Portuguese
- **Dynamic Routing** - Language-specific URLs (`/en/`, `/es/`, `/pt/`)
- **Localized Content** - All text and UI elements translated

### ☁️ **S3 Cloud Storage**
- **Products** - Stored in S3 bucket (`products/products.json`)
- **Orders** - Stored in S3 bucket (`orders/orders.json`)
- **Images** - Product images uploaded to S3 (`images/` folder)
- **Categories** - Category data with fallback defaults
- **Scalable** - Production-ready cloud storage

### 📊 **Admin Dashboard**
- **Product Management** - Add, edit, delete products
- **Order Management** - View, dispatch, and track orders
- **Image Upload** - Direct S3 image upload for products
- **Analytics** - Order statistics and product insights

### 🔄 **Order Workflow**
- **Pending** → Can be dispatched (admin) or cancelled (user)
- **Dispatched** → Can be marked as delivered (admin)
- **Delivered** → Can be returned (user)
- **Returned/Cancelled** → Final status

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- AWS S3 bucket
- AWS credentials

### Environment Setup
Create `.env.local`:
```bash
AWS_REGION=your-region
AWS_S3_BUCKET_NAME=your-bucket-name
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
```

### Installation
```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Seed products to S3 (optional)
npm run seed-products
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## 🏗️ Architecture

### **Frontend**
- **Next.js 14** - App Router, Server Components
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Modern styling
- **Shadcn/ui** - Component library
- **Next-intl** - Internationalization

### **Backend**
- **API Routes** - RESTful endpoints
- **S3 Integration** - AWS SDK for data storage
- **File Upload** - Direct S3 image upload
- **Error Handling** - Comprehensive error management

### **Data Storage**
```
S3 Bucket Structure:
├── products/
│   └── products.json          # All product data
├── orders/
│   └── orders.json           # All order data
├── images/
│   └── [product-images]      # Product images
└── categories/
    └── categories.json       # Category data (optional)
```

## 📁 Project Structure

```
src/
├── app/
│   ├── [lang]/              # Language-specific routes
│   │   ├── products/        # Product pages
│   │   ├── cart/           # Shopping cart
│   │   ├── account/        # User account
│   │   └── dashboard/      # Admin dashboard
│   └── api/                # API routes
│       ├── products/       # Product APIs
│       ├── orders/         # Order APIs
│       ├── categories/     # Category APIs
│       └── upload-s3/      # S3 upload API
├── components/             # Reusable components
├── contexts/              # React contexts
├── types/                 # TypeScript definitions
└── lib/                   # Utility functions
```

## 🔧 API Endpoints

### **Products**
- `GET /api/products` - List products (with filters)
- `POST /api/products` - Create product
- `PUT /api/products` - Update product
- `GET /api/products/featured` - Featured products
- `GET /api/products/bestsellers` - Best sellers
- `GET /api/products/newarrival` - New arrivals

### **Orders**
- `GET /api/orders` - List orders
- `POST /api/orders` - Create order
- `PATCH /api/orders/[id]` - Update order status
- `POST /api/orders/[id]/cancel` - Cancel order
- `POST /api/orders/[id]/return` - Return order

### **Categories**
- `GET /api/categories` - List categories

### **Upload**
- `POST /api/upload-s3` - Upload images to S3

## 🌍 Deployment

### **Vercel (Recommended)**
```bash
# Deploy to Vercel
vercel --prod
```

### **Environment Variables**
Set these in your deployment platform:
- `AWS_REGION`
- `AWS_S3_BUCKET_NAME` 
- `AWS_ACCESS_KEY_ID`
- `AWS_SECRET_ACCESS_KEY`

## 📝 Scripts

```bash
npm run dev          # Development server
npm run build        # Production build
npm run start        # Production server
npm run lint         # ESLint
npm run seed-products # Seed products to S3
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

---

**Built with ❤️ using Next.js and AWS S3**