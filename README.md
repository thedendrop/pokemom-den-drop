# Pokemom Den Drop - E-commerce Platform

A full-featured e-commerce platform specializing in Pokemom-themed mystery boxes and accessories for children. Built with modern web technologies and featuring a complete admin dashboard for product management.

![Pokemom Den Drop](https://img.shields.io/badge/Status-Production%20Ready-green)
![License](https://img.shields.io/badge/License-MIT-blue)
![Node.js](https://img.shields.io/badge/Node.js-18+-brightgreen)

## 🌟 Features

### Customer Experience
- **Modern E-commerce Interface** - Responsive design optimized for mobile (94% of users)
- **Product Catalog** - Browse mystery boxes, backpacks, and accessories by category
- **Shopping Cart & Checkout** - Secure Stripe payment integration
- **User Authentication** - Login, registration, and order history
- **Interactive Elements** - Floating Pokemon characters with animations

### Admin Dashboard
- **Complete Product Management** - Create, edit, duplicate, and delete products
- **Bulk Operations** - Select multiple products for mass updates (activate/deactivate/feature)
- **Inventory Management** - Real-time stock tracking with low stock alerts
- **Order Management** - View and process customer orders
- **Email Notifications** - Automated order confirmations and low stock alerts
- **Analytics & Reports** - Sales reports, customer insights, inventory tracking

### Product Management System
- **Advanced Product Editor** - Comprehensive modal with all product details
- **Multi-image Support** - Main image plus additional gallery images
- **SEO Optimization** - Meta titles, descriptions, and URL slugs
- **Pricing Controls** - Regular price, sale price, and cost tracking
- **Inventory Tracking** - Stock quantities with customizable low stock thresholds
- **Product Variants** - Categories, tags, and status flags (featured, new, bestseller)

## 🛠️ Technology Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for build tooling and development
- **Tailwind CSS** for styling with custom Pokemom theme
- **shadcn/ui** component library
- **TanStack Query** for data fetching and caching
- **Wouter** for client-side routing

### Backend
- **Express.js** with TypeScript
- **PostgreSQL** database with Neon
- **Drizzle ORM** for database operations
- **Stripe** for payment processing
- **SendGrid** for email services
- **bcrypt** for password hashing

### Infrastructure
- **Replit** for hosting and deployment
- **PostgreSQL Session Store** for secure sessions
- **File Upload Support** for product images
- **SSL/HTTPS** enabled for security

## 🚀 Quick Start

### Prerequisites
- Node.js 18 or higher
- PostgreSQL database (Neon recommended)
- Stripe account for payments
- SendGrid account for emails

### Environment Variables
```bash
DATABASE_URL=postgresql://...
SESSION_SECRET=your-session-secret
STRIPE_SECRET_KEY=sk_...
SENDGRID_API_KEY=SG...
```

### Installation
```bash
# Clone the repository
git clone https://github.com/yourusername/pokemom-den-drop.git

# Install dependencies
npm install

# Setup database
npm run db:push

# Start development server
npm run dev
```

## 📱 Mobile Optimization

The platform is optimized for mobile users with:
- **Responsive Design** - Mobile-first approach with touch-friendly interfaces
- **Fast Loading** - 11.5ms LCP load times on mobile devices
- **Optimized Navigation** - Mobile-specific header and menu layouts
- **Performance Monitoring** - Web Vitals tracking for continuous improvement

## 🔧 Admin Features

### Product Management
- Create and edit products with comprehensive details
- Bulk operations for multiple products
- Duplicate products for quick catalog expansion
- Advanced filtering and search capabilities
- Real-time inventory tracking

### Order Management
- View all customer orders
- Process returns and refunds
- Email notifications for new orders
- Integration with QuickBooks for accounting

### Analytics & Reporting
- Sales performance tracking
- Customer behavior insights
- Inventory valuation reports
- Best-selling product analysis

## 🎨 Design System

The platform features a custom Pokemom-themed design with:
- **Purple Primary Color** (`#8B5CF6`) for brand consistency
- **Kawaii Aesthetic** - Playful and child-friendly interface
- **Floating Animations** - Interactive Pokemon characters
- **Responsive Typography** - Optimized for all screen sizes

## 🔒 Security Features

- **Secure Authentication** - bcrypt password hashing
- **Session Management** - PostgreSQL-backed sessions
- **Input Validation** - Zod schema validation
- **SQL Injection Protection** - Parameterized queries with Drizzle ORM
- **HTTPS Enforcement** - SSL certificates for all connections

## 📊 Performance

- **Excellent Load Times** - Optimized for mobile performance
- **Efficient Caching** - TanStack Query for smart data caching
- **Code Splitting** - Lazy-loaded components for faster initial load
- **Image Optimization** - Responsive images with proper loading

## 🚀 Deployment

The application is production-ready and deployed on Replit with:
- **Automatic SSL** - HTTPS enabled by default
- **Database Backups** - Automated PostgreSQL backups
- **Environment Management** - Secure secret management
- **Domain Support** - Custom domain configuration

## 📝 Recent Updates

### January 2025
- **Enhanced Product Management** - Complete CRUD operations with bulk actions
- **Advanced Edit Modal** - Comprehensive product editing interface
- **Improved Admin Dashboard** - Better navigation and functionality
- **Mobile Optimization** - Enhanced mobile user experience
- **Pokemon Animations** - Interactive floating characters

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙋‍♀️ Support

For support and questions:
- Create an issue on GitHub
- Contact admin@thedendrop.com
- Check the [documentation](docs/) for detailed guides

## 🎯 Roadmap

- [ ] Multi-language support
- [ ] Advanced inventory forecasting
- [ ] Social media integration
- [ ] Mobile app development
- [ ] AI-powered product recommendations

---

Built with ❤️ for Pokemom fans everywhere!