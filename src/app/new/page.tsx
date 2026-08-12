import { redirect } from 'next/navigation';

export default async function NewAppPage() {
  redirect('/admin/ship');
}
