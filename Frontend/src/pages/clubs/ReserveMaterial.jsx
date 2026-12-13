import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import axios from 'axios';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FileText, X } from 'lucide-react';
import ClubModal from './components/ClubModal';

const schema = yup.object({ file: yup.mixed().required('A PDF request is required').test('format', 'Only PDF files are allowed', value => !value || value.type === 'application/pdf') });
export default function ReserveMaterial({ setReserve, clubId, token }) {
  const client = useQueryClient();
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');
  const { setValue, handleSubmit, watch, formState: { errors } } = useForm({ resolver: yupResolver(schema), defaultValues: { file: null } });
  const file = watch('file');
  const chooseFile = files => { if (files?.[0]) setValue('file', files[0], { shouldValidate: true }); };
  const mutation = useMutation({
    mutationFn: payload => axios.post('http://localhost:8000/api/materials', payload, { headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' } }),
    onSuccess: () => { client.invalidateQueries({ queryKey: ['material-reservations'] }); setReserve(false); },
    onError: err => setError(err.response?.data?.message || 'Unable to send your request. Your selected file has been kept so you can try again.'),
  });
  const submit = ({ file }) => {
    setError('');
    const payload = new FormData(); payload.append('club_id', String(clubId)); payload.append('pdf_demande', file);
    mutation.mutate(payload);
  };
  return (
    <ClubModal title="Request Materials" description="Upload a PDF describing the equipment your club needs." onClose={() => setReserve(false)} busy={mutation.isPending}>
      <form className="club-form" onSubmit={handleSubmit(submit)}>
        <fieldset disabled={mutation.isPending}>
          <div className="club-field"><label htmlFor="material-pdf">Request document <span>*</span></label>
            <div className={`club-upload ${dragging ? 'is-dragging' : ''}`} onDragOver={event => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={event => { event.preventDefault(); setDragging(false); if (!mutation.isPending) chooseFile(event.dataTransfer.files); }}>
              <FileText size={30} /><p>Choose your request PDF</p><span>Browse your files or drag and drop a PDF here.</span>
              <input id="material-pdf" type="file" accept="application/pdf" onChange={event => { chooseFile(event.target.files); event.target.value = ''; }} />
            </div>
            {errors.file && <p className="club-field-error">{errors.file.message}</p>}
            {file && <div className="club-file-summary"><FileText size={22}/><span><strong>{file.name}</strong><small>{(file.size / 1024).toFixed(0)} KB · PDF request</small></span><button type="button" className="club-icon-button" aria-label="Remove PDF" onClick={() => setValue('file', null, { shouldValidate: true })}><X size={18}/></button></div>}
          </div>
        </fieldset>
        {error && <p role="alert" className="club-notice club-notice-error">{error}</p>}
        <div className="club-form-actions"><button type="button" className="club-button-secondary" disabled={mutation.isPending} onClick={() => setReserve(false)}>Cancel</button><button type="submit" className="club-button-primary" disabled={mutation.isPending}>{mutation.isPending ? 'Sending…' : 'Send request'}</button></div>
      </form>
    </ClubModal>
  );
}
