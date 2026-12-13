import { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import axios from 'axios';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import ClubModal from './components/ClubModal';

// Validation schema
const schema = yup.object().shape({
  clubName: yup.string().required('Club name is required'),
  description: yup.string().required('Description is required'),
  phone: yup.string().matches(/^\+?[0-9\- ]+$/, 'Invalid phone number').required('Phone is required'),
  facebook: yup.string().url('Must be a valid URL').nullable().transform(value => value === '' ? null : value),
  instagram: yup.string().url('Must be a valid URL').nullable().transform(value => value === '' ? null : value),
  linkedin: yup.string().url('Must be a valid URL').nullable().transform(value => value === '' ? null : value),
  email: yup.string().email('Invalid email').required('Email is required'),
  photo: yup.mixed().nullable().test(
    "fileSize",
    "File too large (max 5MB)",
    (value) => !value || (value instanceof File && value.size <= 5 * 1024 * 1024)
  ).test(
    "fileType",
    "Unsupported file format (only JPEG, PNG, GIF)",
    (value) => !value || (value instanceof File && ['image/jpeg', 'image/png', 'image/gif'].includes(value.type))
  ),
  verified: yup.boolean().required(),
});

const ModifieProfile = ({ edit, setEdit, clubId, currentClubData, token }) => {
  const [preview, setPreview] = useState(
    currentClubData?.logo && !currentClubData.logo.startsWith('http')
      ? `http://localhost:8000${currentClubData.logo.startsWith('/') ? '' : '/'}${currentClubData.logo}`
      : currentClubData?.logo || null
  );

  const queryClient = useQueryClient();
  const [saveError, setSaveError] = useState('');

  const { register, handleSubmit, control, formState: { errors, isSubmitting }, reset } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      clubName: '',
      description: '',
      phone: '',
      facebook: '',
      instagram: '',
      linkedin: '',
      email: '',
      photo: null,
      verified: false
    }
  });

  const updateClubMutation = useMutation({
    mutationFn: async (formData) => {
      if (!clubId || !token) {
        throw new Error("Club ID or Authorization token is missing.");
      }

      const data = new FormData();
      data.append('name', formData.clubName);
      data.append('description', formData.description);
      data.append('phone', formData.phone);
      data.append('email', formData.email);
      data.append('active', formData.verified ? 'true' : 'false');

      if (formData.facebook) data.append('facebook', formData.facebook);
      if (formData.instagram) data.append('instagram', formData.instagram);
      if (formData.linkedin) data.append('linkedin', formData.linkedin);

      if (formData.photo) data.append('logo', formData.photo);

      const res = await axios.post(
        `http://localhost:8000/api/clubs/update/${clubId}`,
        data,
        {
          headers: {
            'Accept': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
        }
      );
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['club-profile', clubId] });
      queryClient.invalidateQueries({ queryKey: ['clubs'] });
      toast.success('Club profile updated successfully!', {
        position: "top-right",
        autoClose: 2000,
      });
      setEdit(false);
    },
    onError: (error) => {
      console.error('Error updating club profile:', error.response?.data || error.message);
      setSaveError(error.response?.data?.message || 'Unable to update your profile. Please try again.');
    },
  });

  const onSubmit = (data) => {
    setSaveError('');
    updateClubMutation.mutate(data);
  };

  const handlePhotoChange = (file, onChange) => {
    onChange(file);
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result);
      reader.readAsDataURL(file);
    } else {
      setPreview(
        currentClubData?.logo && !currentClubData.logo.startsWith('http')
          ? `http://localhost:8000${currentClubData.logo.startsWith('/') ? '' : '/'}${currentClubData.logo}`
          : currentClubData?.logo || null
      );
    }
  };

  useEffect(() => {
    if (edit && currentClubData) {
      reset({
        clubName: currentClubData?.name || '',
        description: currentClubData?.description || '',
        phone: currentClubData?.phone || '',
        facebook: currentClubData?.facebook || '',
        instagram: currentClubData?.instagram || '',
        linkedin: currentClubData?.linkedin || '',
        email: currentClubData?.email || '',
        photo: null,
        verified: currentClubData?.active || false,
      });
      setPreview(
        currentClubData?.logo && !currentClubData.logo.startsWith('http')
          ? `http://localhost:8000${currentClubData.logo.startsWith('/') ? '' : '/'}${currentClubData.logo}`
          : currentClubData?.logo || null
      );
    }
  }, [edit, currentClubData, reset]);

  return (
    <ClubModal title="Edit Profile" description="Make it easy for students to discover and contact your club." onClose={() => setEdit(false)} busy={updateClubMutation.isPending} wide>
      <form onSubmit={handleSubmit(onSubmit)}  className="club-form club-profile-form">
        {/* Left panel */}
        <div className="club-photo-panel">
          {/* Toggle */}
          <Controller
            control={control}
            name="verified"
            render={({ field }) => (
              <label className="club-active-toggle">
                <input
                  type="checkbox"
                  aria-label="Club active"
                  checked={field.value}
                  onChange={e => field.onChange(e.target.checked)}
                  className="club-checkbox"
                />
                <span>Club active</span>
              </label>
            )}
          />
          {/* Photo placeholder/upload */}
          <div className="w-[180px] h-[180px] rounded-full bg-gray-300 overflow-hidden flex items-center justify-center mt-8">
            {preview
              ? <img src={preview} alt="Preview" className="w-full h-full object-cover" />
              : <div className="text-white text-5xl select-none">👤</div>
            }
          </div>
          <Controller
            control={control}
            name="photo"
            render={({ field }) => (
              <input
                id='uploadImage'
                type="file"
                accept="image/*"
                onChange={e => handlePhotoChange(e.target.files[0], field.onChange)}
                className="club-file-input"
              />
            )}
          />
          <label htmlFor='uploadImage' className="club-upload-label">
            Club photo · JPEG, PNG or GIF, up to 5 MB
          </label>

          {errors.photo && <p className="text-red-600 text-sm mt-2">{errors.photo.message}</p>}

          <h3 className="club-panel-title">Club identity</h3>
          <p className="club-field-help">
            Officially recognized by ENSET<br />Registered under Student Affairs Department.
          </p>
        </div>

        {/* Right panel */}
        <div className="club-profile-fields">
          <div>
            <label htmlFor="profile-clubName">Club name</label>
            <input
              type="text"
              id="profile-clubName" {...register('clubName')}
              className="w-full border border-gray-400 rounded-lg p-3 text-lg"
            />
            {errors.clubName && <p className="text-red-600 text-sm mt-1">{errors.clubName.message}</p>}
          </div>

          <div>
            <label htmlFor="profile-description">Description</label>
            <textarea
              id="profile-description" {...register('description')}
              className="w-full border border-gray-400 rounded-lg p-3 h-40 text-lg resize-none"
            />
            {errors.description && <p className="text-red-600 text-sm mt-1">{errors.description.message}</p>}
          </div>

          <div className="club-field-grid">
            {['phone', 'facebook', 'instagram', 'linkedin'].map((field, idx) => (
              <div key={idx}>
                <label htmlFor={`profile-${field}`}>
                  {field.charAt(0).toUpperCase() + field.slice(1)}
                </label>
                <input
                  type="text"
                  id={`profile-${field}`} {...register(field)}
                  className="w-full border border-gray-400 rounded-lg p-3 text-lg"
                />
                {errors[field] && <p className="text-red-600 text-sm mt-1">{errors[field].message}</p>}
              </div>
            ))}
          </div>

          <div>
            <label htmlFor="profile-email">Email</label>
            <input
              type="email"
              id="profile-email" {...register('email')}
              className="w-full border border-gray-400 rounded-lg p-3 text-lg"
            />
            {errors.email && <p className="text-red-600 text-sm mt-1">{errors.email.message}</p>}
          </div>

          {saveError && <p role="alert" className="club-notice club-notice-error">{saveError}</p>}
          <div className="club-form-actions">
            <button
              onClick={() => setEdit(false)}
              type="button"
              className="club-button-secondary" disabled={updateClubMutation.isPending}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || updateClubMutation.isPending}
              className="club-button-primary"
            >
              {updateClubMutation.isPending ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </div>
      </form>
    </ClubModal>
  );
};

export default ModifieProfile;
