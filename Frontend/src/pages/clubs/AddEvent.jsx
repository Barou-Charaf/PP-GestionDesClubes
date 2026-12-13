import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import axios from 'axios';
import Cookies from 'js-cookie';
import { useParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { ImagePlus, X } from 'lucide-react';
import ClubModal from './components/ClubModal';

const schema = yup.object({ title: yup.string().required('Title is required'), description: yup.string().required('Description is required') });

export default function AddEvent({ clubId: propClubId, setEvent }) {
  const { id } = useParams();
  const clubId = propClubId || Number(id);
  const queryClient = useQueryClient();
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: yupResolver(schema), defaultValues: { title: '', description: '' } });
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    const urls = files.map(file => URL.createObjectURL(file));
    setPreviews(urls);
    return () => urls.forEach(url => URL.revokeObjectURL(url));
  }, [files]);
  const selectImages = event => {
    const selected = Array.from(event.target.files || []);
    event.target.value = '';
    if (files.length + selected.length > 5) return setError('Choose up to 5 images for this event.');
    if (selected.some(file => !file.type.startsWith('image/'))) return setError('Please choose image files.');
    setError('');
    setFiles(current => [...current, ...selected]);
  };
  const submit = async ({ title, description }) => {
    setLoading(true); setError('');
    const payload = new FormData();
    payload.append('club_id', String(clubId)); payload.append('title', title); payload.append('description', description);
    files.forEach(file => payload.append('image[]', file));
    try {
      await axios.post('http://localhost:8000/api/activities', payload, { headers: { Authorization: `Bearer ${Cookies.get('auth_token')}`, Accept: 'application/json' } });
      await queryClient.invalidateQueries({ queryKey: ['club-content'] });
      await queryClient.invalidateQueries({ queryKey: ['activities'] });
      setEvent(false);
    } catch (err) { setError(err.response?.data?.message || 'Unable to publish this event. Please try again.'); }
    finally { setLoading(false); }
  };
  return (
    <ClubModal title="Add Event" description="Share an activity with the ENSET community." onClose={() => setEvent(false)} busy={loading}>
      <form className="club-form" onSubmit={handleSubmit(submit)}>
        <fieldset disabled={loading}>
          <div className="club-field"><label htmlFor="event-title">Event title <span>*</span></label><input id="event-title" placeholder="Give your event a clear title" {...register('title')} aria-invalid={!!errors.title} />{errors.title && <p className="club-field-error">{errors.title.message}</p>}</div>
          <div className="club-field"><label htmlFor="event-description">Description <span>*</span></label><textarea id="event-description" rows={5} placeholder="What is happening, and what should students know?" {...register('description')} aria-invalid={!!errors.description} />{errors.description && <p className="club-field-error">{errors.description.message}</p>}</div>
          <div className="club-field"><label htmlFor="event-images">Event images <small>{files.length} / 5 selected</small></label>
            <div className="club-upload"><ImagePlus size={28} /><p>Add photos or an event poster</p><span>Choose up to 5 images. You can remove them before publishing.</span><input id="event-images" type="file" multiple accept="image/*" onChange={selectImages} /></div>
            {!!previews.length && <div className="club-image-previews">{previews.map((src, index) => <div key={src}><img src={src} alt={`Event preview ${index + 1}`} /><button type="button" aria-label={`Remove image ${index + 1}`} onClick={() => setFiles(current => current.filter((_, i) => i !== index))}><X size={16} /></button></div>)}</div>}
          </div>
        </fieldset>
        {error && <p role="alert" className="club-notice club-notice-error">{error}</p>}
        <div className="club-form-actions"><button type="button" className="club-button-secondary" disabled={loading} onClick={() => setEvent(false)}>Cancel</button><button type="submit" className="club-button-primary" disabled={loading}>{loading ? 'Publishing…' : 'Publish event'}</button></div>
      </form>
    </ClubModal>
  );
}
