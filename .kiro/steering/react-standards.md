inclusion: always

# React Development Standards – Restaurant POS

## 1. React Hooks
- Follow the Rules of Hooks.
- Use useEffect only when synchronizing with external systems.
- Check effect dependencies carefully.
- Implement correct cleanup functions.
- Avoid unnecessary effects.
- Avoid using useCallback and useMemo everywhere.

## 2. State Management
- Maintain a single source of truth for shared data.
- Avoid duplicated state.
- Calculate derived values instead of storing them separately.
- Keep state updates predictable.
- Prevent inconsistent data between screens.

## 3. API and Asynchronous Operations
- Prevent stale API responses from overwriting newer data.
- Handle loading, success, and error states properly.
- Keep side effects outside state updater functions.
- Handle failed API and storage operations safely.
- Avoid unnecessary API requests.

## 5. Performance
- Avoid unnecessary component re-renders.
- Avoid inefficient nested map, filter, and find operations.
- Avoid database queries inside loops.
- Optimize large datasets.
- Use memoization only when it provides a real benefit.

## 6. Component Architecture
- Build reusable components.
- Keep components focused on clear responsibilities.
- Separate UI responsibilities from business logic.
- Avoid duplicated and unused code.
- Follow the existing project architecture.

## 7. Modern React
- Check the installed React version before using newer APIs.
- Use React features such as useActionState, useTransition, useOptimistic, useDeferredValue, useEffectEvent, and useSyncExternalStore only when appropriate and compatible.
- Do not introduce APIs just because they are new.

## 8. Error Handling and Code Quality
- Do not ignore warnings.
- Do not disable ESLint rules to hide problems.
- Use proper TypeScript types.
- Avoid unnecessary dependencies.
- Keep code readable and maintainable.

## 9. Restaurant POS Specific Standards

### POS and Checkout
- Accurate bill, tax, and discount calculations.
- Consistent payment processing.
- Proper tendered amount validation.

### Billing and Invoices
- Tax calculations using Asia/Colombo timezone.
- Discount validation.
- Invoice number and barcode generation.

### Barcode Scanning
- Unique barcode generation.
- Scan validation.
- Barcode display on receipts.

### Products and Inventory
- Consistent product prices.
- Stock tracking.
- Product categorization.

### Tables and Floor Management
- Table status consistency.
- Order merging/splitting logic.
- Floor plan data accuracy.

### Orders and Kitchen Management
- Order transmission to KDS.
- Order status tracking.
- KOT generation.

### Customers
- Customer record consistency.
- Customer history tracking.

### Multi-outlet Management
- Outlet-specific data isolation.
- Branch-level settings.

### Employee Management and Attendance
- Clock in/out validation.
- Working hours calculation.
- Overtime tracking.
- Late arrival/early departure detection.

### Reports and Analytics
- Accurate sales reports.
- Customer analytics.
- Employee performance metrics.

### System Settings
- Feature flag management.
- Branch configuration.
- User permissions.

Give special attention to:
- Accurate bill, tax, and discount calculations.
- Consistent product prices and inventory.
- Correct outlet-specific data.
- Reliable payment and order processing.
- Accurate employee attendance and timestamps.
- Sri Lankan timezone handling using Asia/Colombo.
- Performance with large order and customer datasets.

## 10. Development Workflow Rules

Whenever a feature is created, a bug is fixed, or existing code is modified:

1. Read and understand the relevant existing implementation.
2. Follow the project's existing architecture and conventions.
3. Check the steering instructions before writing code.
4. Reuse existing components, APIs, and services where appropriate.
5. Avoid unnecessary architectural changes.
6. Preserve existing functionality and UI.
7. Implement changes in small, controlled steps.
8. Review the modified code for React best-practice compliance.
9. Run relevant tests, lint, TypeScript, and build checks where available.
10. Report any remaining errors honestly.

## 11. Important Restrictions

- Do not rewrite the entire project.
- Do not redesign the UI.
- Do not break existing features.
- Do not change database structures unnecessarily.
- Do not install unnecessary packages.
- Do not blindly reapply fixes that already exist.
- Do not modify application source files during the initial audit.

## 12. Final Verification

After completing the configuration:

1. Confirm that `.kiro/steering/react-standards.md` exists.
2. Confirm it contains `inclusion: always`.
3. Confirm the standards are being followed in new code.
4. Run relevant tests and lint checks.
5. Verify that existing features still work.