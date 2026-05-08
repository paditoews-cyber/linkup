'use client';
import { useRouter } from 'next/navigation';
import EventForm from '@/components/EventForm';

export default function EditEventPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  return (
    <EventForm
      editId={params.id}
      onSaved={() => router.replace(`/event/${params.id}`)}
      onCancel={() => router.back()}
    />
  );
}
