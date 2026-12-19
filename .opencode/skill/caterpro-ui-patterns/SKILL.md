---
name: caterpro-ui-patterns
description: Use when creating cards, tables, forms, dialogs, empty/loading/error states.
---
- PackageCard: aspect-[4/3], h-full flex-col, footer mt-auto, 2-line clamp description.
- Every list: Skeleton → data → EmptyState; failures → ErrorState with retry.
- Destructive actions: ConfirmDialog. Success/failure: sonner toast.
- Forms: react-hook-form + zod; inline messages; disabled + spinner while submitting.
