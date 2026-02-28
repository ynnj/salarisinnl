import type { Metadata } from 'next';
import SubmitForm from '@/components/SubmitForm';

export const metadata: Metadata = {
  title: 'Salaris toevoegen – SalarisNL',
  description: 'Voeg anoniem jouw bruto maandsalaris toe aan de database.',
};

export default function ToevoegenPage() {
  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Salaris toevoegen</h1>
        <p className="text-gray-500 mt-1">
          Anoniem en gratis. Help anderen door jouw salaris te delen.
        </p>
      </div>
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 sm:p-8">
        <SubmitForm />
      </div>
    </div>
  );
}
