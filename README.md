# Fundraising Campaigns Angular Application

A responsive Angular web application that displays fundraising campaigns with real-time donation updates. The application integrates with REST API, GraphQL API, and WebSocket connections to provide a comprehensive fundraising platform.

## Features

- **Campaign List**: Responsive grid displaying campaigns with images, names, progress bars, and current amounts
- **Campaign Details**: Detailed view with hero section, progress statistics, donor list, and action buttons
- **Real-time Updates**: WebSocket integration for live donation amount updates
- **Responsive Design**: Mobile-first design with pixel-perfect responsive UI
- **Error Handling**: Comprehensive error handling for API failures and partial GraphQL responses
- **Modern UI**: Beautiful and modern interface with smooth animations and transitions

## Tech Stack

- **Angular 20.0.0**: Latest Angular framework
- **Apollo Angular**: GraphQL client integration
- **SCSS**: Styling with BEM naming conventions
- **TypeScript**: Type-safe development
- **RxJS**: Reactive programming for data streams
- **CSS Grid & Flexbox**: Modern layout techniques

## API Integration

### REST API
- **Endpoint**: `https://raise-right-assessment-mocks.up.railway.app/campaigns`
- **Purpose**: Fetches list of campaigns

### GraphQL API
- **Endpoint**: `https://raise-right-assessment-mocks.up.railway.app/graphql`
- **Purpose**: Fetches detailed campaign information including donor lists
- **Features**: Partial error handling for resilient data loading

### WebSocket
- **Endpoint**: `wss://raise-right-assessment-mocks.up.railway.app/donations`
- **Purpose**: Real-time donation updates
- **Events**: Listens for donation events and updates campaign amounts

## Project Structure

```
src/
├── app/
│   ├── components/
│   │   ├── campaign-list/          # Campaign list component
│   │   └── campaign-detail/        # Campaign detail component
│   ├── services/
│   │   └── campaign.service.ts     # API integration service
│   ├── models/
│   │   └── campaign.ts             # TypeScript interfaces
│   ├── app.config.ts               # Application configuration
│   ├── app.routes.ts               # Routing configuration
│   └── app.component.ts            # Root component
├── styles.scss                     # Global styles
└── index.html                      # Main HTML file
```

## Setup Instructions

### Prerequisites

- Node.js (version 18 or higher)
- npm (version 9 or higher)
- Angular CLI (version 17 or higher)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Assessment
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```
   or
   ```bash
   ng serve
   ```

4. **Open the application**
   Navigate to `http://localhost:4200` in your browser

### Alternative Port

If port 4200 is in use, you can start the server on a different port:
```bash
ng serve --port 4201
```

## Available Scripts

- `npm start` - Start the development server
- `npm run build` - Build the application for production
- `npm test` - Run unit tests
- `npm run lint` - Run linting checks

## Component Overview

### Campaign List Component
- Displays campaigns in a responsive grid layout
- Shows campaign image, name, progress bar, and current amount
- Handles loading states, errors, and empty states
- Subscribes to real-time donation updates
- Provides navigation to campaign details

### Campaign Detail Component
- Shows detailed campaign information with hero section
- Displays progress statistics (raised, goal, percentage)
- Lists recent donors with avatars and amounts
- Handles partial GraphQL errors gracefully
- Provides action buttons for donation and sharing
- Real-time updates for donation amounts

### Campaign Service
- Integrates with REST API for campaign list
- Uses GraphQL for detailed campaign data
- Manages WebSocket connection for real-time updates
- Provides error handling and retry mechanisms
- Exposes observables for reactive data flow

## Styling Architecture

### SCSS with BEM Methodology
- **Block**: `.campaign-list`, `.campaign-detail`, `.donor-card`
- **Element**: `.campaign-list__item`, `.campaign-detail__title`
- **Modifier**: `.campaign-list__item--featured`

### Responsive Design
- Mobile-first approach with progressive enhancement
- Breakpoints: 480px (mobile), 768px (tablet), 1024px (desktop)
- CSS Grid and Flexbox for modern layouts
- Smooth animations and transitions

### Design System
- Consistent color palette with semantic naming
- Typography scale with proper line heights
- Spacing system using rem units
- Focus management for accessibility

## Error Handling

### REST API Errors
- Network failures with retry mechanisms
- HTTP error status handling
- User-friendly error messages

### GraphQL Errors
- Partial error handling for resilient data loading
- Field-level error management
- Graceful degradation of functionality

### WebSocket Errors
- Connection failure handling
- Automatic reconnection attempts
- Fallback to polling if needed

## Performance Optimizations

- **Lazy Loading**: Components loaded on demand
- **Change Detection**: OnPush strategy where applicable
- **TrackBy Functions**: Optimized list rendering
- **Image Optimization**: Responsive images with proper sizing
- **Bundle Optimization**: Tree shaking and code splitting

## Accessibility Features

- **Keyboard Navigation**: Full keyboard support
- **Screen Reader Support**: Proper ARIA labels and roles
- **Focus Management**: Visible focus indicators
- **Color Contrast**: WCAG AA compliant colors
- **Semantic HTML**: Proper heading hierarchy and landmarks

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Production Deployment

### Build for Production
```bash
npm run build
```

### Environment Configuration
The application uses environment-specific configurations for API endpoints. Update the environment files as needed for different deployment environments.

### Deployment Options
- **Static Hosting**: Netlify, Vercel, GitHub Pages
- **Cloud Platforms**: AWS S3, Azure Static Web Apps
- **CDN**: CloudFront, CloudFlare

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For questions or issues, please create an issue in the repository or contact the development team.
