import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import Cookies from 'js-cookie';
import { useParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { ImagePlus, X } from 'lucide-react';
import ClubModal from './components/ClubModal';

const schema = yup.object({
  title: yup.string().required('Title is required'), description: yup.string(),
  image: yup.mixed().nullable().required('An image is required').test('size', 'Choose an image smaller than 1 MB', value => !value || value.size <= 1024 * 1024).test('type', 'Please choose an image file', value => !value || value.type.startsWith('image/')),
});
export default function AddAnouce({ setAnouce, onSuccess }) {
  const { id: clubId } = useParams();
  const queryClient = useQueryClient();
  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm({ resolver: yupResolver(schema), defaultValues: { title: '', description: '', image: null } });
  const file = watch('image');
  const [preview, setPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!file) { setPreview(null); return; }
    const url = URL.createObjectURL(file); setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  const submit = async data => {
    setUploading(true); setError('');
    const payload = new FormData();
    payload.append('club_id', clubId); payload.append('title', data.title); payload.append('description', data.description || ''); payload.append('image', data.image);
    try {
      await axios.post('http://localhost:8000/api/announcements', payload, { headers: { Authorization: `Bearer ${Cookies.get('auth_token')}`, Accept: 'application/json' } });
      await queryClient.invalidateQueries({ queryKey: ['all-announcements'] });
      await queryClient.invalidateQueries({ queryKey: ['club-content'] });
      onSuccess?.(); setAnouce(false);
    } catch (err) { setError(err.response?.data?.message || 'Unable to publish this announcement. Please try again.'); }
    finally { setUploading(false); }
  };
  return (
    <ClubModal title="Add Announcement" description="Keep students informed with news from your club." onClose={() => setAnouce(false)} busy={uploading}>
      <form className="club-form" onSubmit={handleSubmit(submit)}>
        <fieldset disabled={uploading}>
          <div className="club-field"><label htmlFor="announcement-title">Announcement title <span>*</span></label><input id="announcement-title" placeholder="What would you like to share?" {...register('title')} aria-invalid={!!errors.title} />{errors.title && <p className="club-field-error">{errors.title.message}</p>}</div>
          <div className="club-field"><label htmlFor="announcement-description">Description <small>Optional</small></label><textarea id="announcement-description" rows={4} placeholder="Add useful details for students" {...register('description')} /></div>
          <div className="club-field"><label htmlFor="announcement-image">Announcement image <span>*</span></label>
            <div className="club-upload"><ImagePlus size={28} /><p>Upload your announcement poster</p><span>One image, up to 1 MB.</span><input id="announcement-image" type="file" accept="image/*" onChange={event => { if (event.target.files[0]) setValue('image', event.target.files[0], { shouldValidate: true }); event.target.value = ''; }} /></div>
            {errors.image && <p className="club-field-error">{errors.image.message}</p>}
            {preview && <div className="club-image-previews club-single-preview"><div><img src={preview} alt="Announcement preview" /><button type="button" aria-label="Remove announcement image" onClick={() => setValue('image', null, { shouldValidate: true })}><X size={16} /></button></div></div>}
          </div>
        </fieldset>
        {error && <p role="alert" className="club-notice club-notice-error">{error}</p>}
        <div className="club-form-actions"><button type="button" className="club-button-secondary" disabled={uploading} onClick={() => setAnouce(false)}>Cancel</button><button type="submit" className="club-button-primary" disabled={uploading}>{uploading ? 'Publishing…' : 'Publish announcement'}</button></div>
      </form>
    </ClubModal>
  );
}
