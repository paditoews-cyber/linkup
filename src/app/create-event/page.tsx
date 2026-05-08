'use client';
import { useRouter } from 'next/navigation';
import EventForm from '@/components/EventForm';

export default function CreateEventPage() {
  const router = useRouter();
  return <EventForm onSaved={() => router.replace('/feed')} onCancel={() => router.back()} />;
}
