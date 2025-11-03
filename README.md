# LastMile.com: Last Mile Activator Platform

LastMile.com is a full-stack web application designed to connect brands with promoters for pop-up campaigns, featuring distinct portals for Admin, Brands/Clients, and Promoters. The platform aims to streamline campaign management, promoter booking, and performance tracking.

## Features

- **Authentication**: Secure user authentication (Sign-up/Login) for Admin, Brand/Client, and Promoter roles using Firebase Authentication.
- **Role-Based Access Control**: Different dashboards and functionalities based on user roles.
- **Admin Portal**:
  - Dashboard with key analytics (total campaigns, promoters booked, estimated revenue).
  - Approve/reject promoter profiles.
  - View and manage all active campaigns.
  - Upload and manage pop-up kit designs (images, PDFs).
  - Create, edit, and delete campaign packages (pricing tiers, zones, categories).
- **Brand/Client Portal**:
  - Intuitive interface to book pop-up campaigns (specifying location, dates, duration, number of promoters, and package tier).
  - Upload brand guidelines (logos, mood boards).
  - View mock campaign performance metrics (reach, engagement).
  - Request feedback reports after campaign completion.
- **Promoter Portal**:
  - Browse and apply for available gigs based on location and availability.
  - View confirmed bookings.
  - Submit proof-of-work (images, notes) for completed campaigns.
  - Anonymously rate campaigns and brands.
- **Modern UI/UX**: Clean, responsive, and mobile-first design using Tailwind CSS, inspired by platforms like Airbnb and Stripe.
- **Notification System**: Basic in-app notifications for important updates (e.g., successful booking, errors).
- **Demo Data**: Automatically populates Firebase with sample users, campaigns, and packages for easy demonstration.

## Technology Stack

- **Frontend**: React 18+ (TypeScript), Tailwind CSS
- **Backend**: Firebase (Authentication, Firestore Database, Functions - though functions are not explicitly implemented in this client-side demo, Firebase is set up to support them)

## Project Structure
