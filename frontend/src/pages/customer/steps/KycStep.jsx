import React, { useState } from 'react';
import api, { apiErrorMessage } from '../../../lib/api';
import { Button, Field, inputClass, Alert, Card } from '../../../components/ui';
import { 
  User, 
  MapPin, 
  UploadCloud, 
  ArrowRight,
  ShieldCheck,
  FileCheck
} from 'lucide-react';

export default function KycStep({ appData, user, onAdvance }) {
  const initialName = appData?.kyc?.full_name && appData.kyc.full_name !== 'Address pending update'
    ? appData.kyc.full_name
    : '';

  const [form, setForm] = useState({
    fullName: initialName, 
    dob: appData?.kyc?.dob || '', 
    gender: appData?.kyc?.gender || '', 
    address: (appData?.kyc?.address && appData.kyc.address !== 'Address pending update') ? appData.kyc.address : '', 
    idType: appData?.kyc?.id_type || 'Aadhaar', 
    idNumber: (appData?.kyc?.id_number && appData.kyc.id_number !== '000000000000') ? appData.kyc.id_number : '',
  });
  const [fileName, setFileName] = useState('');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);

  function validateField(name, value, idTypeOverride) {
    const activeIdType = idTypeOverride || form.idType;
    let err = '';

    if (name === 'fullName') {
      if (!value.trim()) err = 'Full legal name is required.';
      else if (!/^[a-zA-Z\s.]{2,100}$/.test(value.trim())) {
        err = 'Name should contain only letters and spaces (min 2 characters).';
      }
    }

    if (name === 'dob') {
      if (!value) err = 'Date of birth is required.';
      else {
        const bDate = new Date(value);
        const today = new Date();
        let age = today.getFullYear() - bDate.getFullYear();
        const m = today.getMonth() - bDate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < bDate.getDate())) age--;
        if (age < 18) err = 'Applicant must be at least 18 years old.';
        else if (age > 100) err = 'Please enter a valid date of birth.';
      }
    }

    if (name === 'address') {
      if (!value.trim()) err = 'Residential address is required.';
      else if (value.trim().length < 10) err = 'Please enter complete address details (at least 10 characters).';
    }

    if (name === 'idNumber') {
      const clean = value.replace(/\s+/g, '').toUpperCase();
      if (!clean) err = `${activeIdType} number is required.`;
      else if (activeIdType === 'Aadhaar') {
        if (!/^\d{12}$/.test(clean)) err = 'Aadhaar number must be exactly 12 numeric digits.';
      } else if (activeIdType === 'PAN') {
        if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(clean)) err = 'PAN format must be 5 letters, 4 digits, 1 letter (e.g. ABCDE1234F).';
      } else if (activeIdType === 'Passport') {
        if (!/^[A-Z][0-9]{7}$/.test(clean)) err = 'Passport format must be 1 letter followed by 7 digits (e.g. A1234567).';
      } else if (activeIdType === 'Voter ID') {
        if (!/^[A-Z]{3}[0-9]{7}$/.test(clean)) err = 'Voter ID format must be 3 letters followed by 7 digits (e.g. ABC1234567).';
      }
    }

    return err;
  }

  function set(k, v) { 
    setForm((prev) => {
      const updated = { ...prev, [k]: v };
      if (k === 'idType') {
        const idErr = validateField('idNumber', prev.idNumber, v);
        setFieldErrors((f) => ({ ...f, idNumber: idErr }));
      }
      return updated;
    });

    const err = validateField(k, v);
    setFieldErrors((prev) => ({ ...prev, [k]: err }));
  }

  function formatIdInput(val, type) {
    if (type === 'Aadhaar') {
      const digits = val.replace(/\D/g, '').slice(0, 12);
      return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
    }
    if (type === 'PAN') {
      return val.toUpperCase().slice(0, 10);
    }
    if (type === 'Passport') {
      return val.toUpperCase().slice(0, 8);
    }
    if (type === 'Voter ID') {
      return val.toUpperCase().slice(0, 10);
    }
    return val;
  }

  async function submit(e) {
    e.preventDefault();
    setError('');

    const errors = {
      fullName: validateField('fullName', form.fullName),
      dob: validateField('dob', form.dob),
      address: validateField('address', form.address),
      idNumber: validateField('idNumber', form.idNumber),
    };

    setFieldErrors(errors);

    const hasError = Object.values(errors).some((err) => Boolean(err));
    if (hasError) {
      setError('Please fix the highlighted validation errors before continuing.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...form,
        idNumber: form.idNumber.replace(/\s+/g, '').toUpperCase(),
      };
      await api.post('/application/kyc', payload);
      await onAdvance();
    } catch (err) { 
      setError(apiErrorMessage(err)); 
    } finally { 
      setLoading(false); 
    }
  }

  return (
    <Card className="border border-[#E4E7EC] shadow-xs">
      {/* Step Header */}
      <div className="flex items-center gap-2 mb-2">
        <span className="px-2.5 py-0.5 rounded text-xs font-semibold uppercase bg-[#EAF2FB] text-[#123B6D]">
          Step 2 of 8
        </span>
        <span className="text-xs text-[#667085] font-medium">KYC & CITIZEN IDENTITY</span>
      </div>

      <h2 className="text-xl sm:text-2xl font-bold text-[#172033] mb-1">
        KYC details & identification
      </h2>
      <p className="text-[#667085] text-xs sm:text-sm mb-6 leading-relaxed">
        Please provide your government-issued identification details for automated compliance verification.
      </p>

      <Alert>{error}</Alert>

      <form onSubmit={submit} className="space-y-6">
        
        {/* Personal Details Group */}
        <div className="bg-[#F8FAFC] rounded-lg p-5 border border-[#E4E7EC]">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#344054] mb-4 flex items-center gap-2">
            <User className="w-4 h-4 text-[#123B6D]" />
            <span>Personal Information</span>
          </h3>

          <div className="grid sm:grid-cols-2 gap-4">
            <Field 
              label="Full Legal Name" 
              hint="As printed on government ID" 
              error={fieldErrors.fullName}
              required
            >
              <input
                required
                className={`${inputClass} ${fieldErrors.fullName ? 'border-[#DC2626] focus:border-[#DC2626]' : ''}`}
                value={form.fullName}
                onChange={(e) => set('fullName', e.target.value)}
                placeholder="e.g. Rahul Sharma"
              />
            </Field>

            <Field 
              label="Date of Birth" 
              hint="Must be at least 18 years of age" 
              error={fieldErrors.dob}
              required
            >
              <input
                type="date"
                required
                max={new Date(new Date().setFullYear(new Date().getFullYear() - 18)).toISOString().split('T')[0]}
                className={`${inputClass} ${fieldErrors.dob ? 'border-[#DC2626] focus:border-[#DC2626]' : ''}`}
                value={form.dob}
                onChange={(e) => set('dob', e.target.value)}
              />
            </Field>

            <Field label="Gender" required>
              <select
                required
                className={inputClass}
                value={form.gender}
                onChange={(e) => set('gender', e.target.value)}
              >
                <option value="">Select gender</option>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </Field>

            <Field label="Identity Document Type" required>
              <select
                className={inputClass}
                value={form.idType}
                onChange={(e) => set('idType', e.target.value)}
              >
                <option value="Aadhaar">Aadhaar Card (12 Digits)</option>
                <option value="PAN">PAN Card (10 Alphanumeric)</option>
                <option value="Passport">Passport (1 Letter + 7 Digits)</option>
                <option value="Voter ID">Voter ID (3 Letters + 7 Digits)</option>
              </select>
            </Field>
          </div>
        </div>

        {/* Address & ID Number Group */}
        <div className="bg-[#F8FAFC] rounded-lg p-5 border border-[#E4E7EC]">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#344054] mb-4 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#123B6D]" />
            <span>Address & Document Details</span>
          </h3>

          <div className="space-y-4">
            <Field 
              label="Current Residential Address" 
              hint="Complete residential address with City, State & PIN (min 10 characters)" 
              error={fieldErrors.address}
              required
            >
              <textarea
                required
                rows={2}
                className={`w-full rounded-md border border-[#D0D5DD] bg-white p-3 text-sm text-[#172033] placeholder:text-[#98A2B3] focus:border-[#123B6D] focus:ring-2 focus:ring-[#123B6D]/15 focus:outline-none transition-colors shadow-xs ${fieldErrors.address ? 'border-[#DC2626] focus:border-[#DC2626]' : ''}`}
                value={form.address}
                onChange={(e) => set('address', e.target.value)}
                placeholder="Flat 402, Green Heights, Outer Ring Road, Bengaluru, Karnataka - 560103"
              />
            </Field>

            <div className="grid sm:grid-cols-2 gap-4">
              <Field 
                label={`${form.idType} Number`} 
                hint={
                  form.idType === 'Aadhaar' 
                    ? 'Must be exactly 12 numeric digits' 
                    : form.idType === 'PAN' 
                    ? 'Format: ABCDE1234F (5 letters, 4 digits, 1 letter)' 
                    : form.idType === 'Passport' 
                    ? 'Format: A1234567 (1 letter + 7 digits)' 
                    : 'Format: ABC1234567 (3 letters + 7 digits)'
                }
                error={fieldErrors.idNumber}
                required
              >
                <input
                  required
                  maxLength={form.idType === 'Aadhaar' ? 14 : 10}
                  className={`${inputClass} font-mono uppercase font-semibold ${fieldErrors.idNumber ? 'border-[#DC2626] focus:border-[#DC2626]' : ''}`}
                  value={form.idNumber}
                  onChange={(e) => set('idNumber', formatIdInput(e.target.value, form.idType))}
                  placeholder={
                    form.idType === 'Aadhaar' 
                      ? '1234 5678 9012' 
                      : form.idType === 'PAN' 
                      ? 'ABCDE1234F' 
                      : form.idType === 'Passport' 
                      ? 'A1234567' 
                      : 'ABC1234567'
                  }
                />
              </Field>

              <Field label="ID Proof Document (Optional)">
                <div className="relative">
                  <input
                    type="file"
                    id="doc-upload"
                    accept="image/*,.pdf"
                    className="hidden"
                    onChange={(e) => setFileName(e.target.files?.[0]?.name || '')}
                  />
                  <label
                    htmlFor="doc-upload"
                    className="h-10 flex items-center justify-between px-3.5 rounded-md border border-dashed border-[#D0D5DD] bg-white hover:bg-[#F9FAFB] cursor-pointer text-xs text-[#344054] transition-colors shadow-xs"
                  >
                    <div className="flex items-center gap-2 truncate">
                      <UploadCloud className="w-4 h-4 text-[#123B6D] shrink-0" />
                      <span className="truncate font-medium">{fileName || 'Upload ID image or PDF'}</span>
                    </div>
                    <span className="text-[11px] font-semibold text-[#123B6D] bg-[#EAF2FB] px-2 py-0.5 rounded">Browse</span>
                  </label>
                </div>
              </Field>
            </div>
          </div>
        </div>

        {/* Submit action */}
        <div className="pt-2 flex justify-end">
          <Button type="submit" variant="primary" className="h-10 px-6 text-sm font-semibold" loading={loading}>
            Save & Continue to Credit Assessment
            {!loading && <ArrowRight className="w-4 h-4 ml-1" />}
          </Button>
        </div>
      </form>
    </Card>
  );
}
