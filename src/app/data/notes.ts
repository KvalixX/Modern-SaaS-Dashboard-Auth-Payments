import { NotesType } from "../(DashboardLayout)/types/apps/notes";

export const NotesData: NotesType[] = [
  {
    id: 1,
    color: 'primary',
    title:
      'Review the new Stripe integration documentation. Ensure webhooks are correctly configured for subscription lifecycle events like trial expiration and payment failure.',
    datef: '2023-06-03T23:28:56.782Z',
    deleted: false,
  },
  {
    id: 2,
    color: 'error',
    title:
      'Critical: Fix the memory leak in the dashboard analytics chart. The data polling interval seems to be overlapping, causing UI lag on mobile devices.',
    datef: '2023-06-02T23:28:56.782Z',
    deleted: false,
  },
  {
    id: 3,
    color: 'warning',
    title:
      'Update the pricing table to include the new Enterprise features: Dedicated support, Custom SLAs, and SSO integration via SAML.',
    datef: '2023-06-01T23:28:56.782Z',
    deleted: false,
  },
  {
    id: 4,
    color: 'success',
    title:
      'Successfully migrated the production database to the new high-availability cluster. All services are operational with 0ms downtime during the transition.',
    datef: '2023-06-03T23:28:56.782Z',
    deleted: false,
  },
];
