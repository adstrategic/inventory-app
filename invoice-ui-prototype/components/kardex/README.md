# Kardex Module

This module provides the frontend functionality for managing inventory tracking and stock control (kardex) in the invoice software system.

## Features

- **List Kardex**: View all inventory tracking records with pagination and search
- **View Details**: See detailed information about specific kardex records
- **Update Settings**: Modify kardex settings like minimum/maximum stock levels, reorder times, etc.
- **Search & Filter**: Search kardex records by product, reference, warehouse, or card number

## Components Structure

```
components/kardex/
├── hooks/
│   ├── useKardex.ts              # React Query hooks for kardex operations
│   └── useKardexActions.ts       # Hook for managing kardex actions and modal states
├── kardex-content.tsx            # Main content component with table and filters
├── kardex-table.tsx              # Table component for displaying kardex records
├── kardex-filters.tsx            # Search and filter controls
├── kardex-actions.tsx            # Action buttons (create, edit, etc.)
├── kardex-form.tsx               # Form modal for editing kardex settings
├── kardex-details.tsx            # Detailed view of individual kardex records
└── README.md                     # This file
```

## API Integration

The module integrates with the backend kardex API endpoints:

- `GET /api/inventario/kardex` - List kardex records
- `GET /api/inventario/kardex/:sequence` - Get kardex by sequence
- `PUT /api/inventario/kardex/:sequence` - Update kardex settings

## Data Model

The kardex data structure includes:

- **Product Information**: Description, reference, group, unit of measure
- **Warehouse Information**: Name, location, responsible person
- **Stock Information**: Current stock, entries, outputs, costs
- **Settings**: Min/max stock levels, reorder time, card number, last detail

## Usage

### Main Page

Navigate to `/kardex` to see the list of all kardex records.

### Individual Record

Click on a kardex record or navigate to `/kardex/[sequence]` to view detailed information.

### Editing Settings

Use the "Edit Settings" button to modify kardex configuration like stock levels and reorder times.

## Dependencies

- React Query for data fetching and caching
- React Hook Form for form management
- Zod for form validation
- Tailwind CSS for styling
- Lucide React for icons

## Future Enhancements

- Create new kardex records
- Delete kardex records
- Advanced filtering by warehouse, product group, stock levels
- Export functionality
- Bulk operations
- Stock movement history
- Reorder alerts and notifications
