import { useEffect, useState } from "react";
import {
  Camera,
  KeyRound,
  Save,
  UserRound,
} from "lucide-react";

import MainLayout from "../components/layout/MainLayout";
import Card from "../components/common/Card";
import Button from "../components/common/Button";
import Input from "../components/common/Input";

import userApi from "../api/user.api";
import { useAuth } from "../context/AuthContext";

function getErrorMessage(error) {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    "Something went wrong. Please try again."
  );
}

function getInitials(firstName, lastName) {
  const first = firstName?.trim()?.[0] || "";
  const last = lastName?.trim()?.[0] || "";

  return `${first}${last}`.toUpperCase() || "U";
}

function resolveProfileImageUrl(imagePath) {
  if (!imagePath) return "";

  let configuredBase =
    import.meta.env.VITE_API_BASE_URL ||
    (import.meta.env.PROD ? "/api/v1" : "http://localhost:5000/api/v1");

  while (configuredBase.endsWith("/")) {
    configuredBase = configuredBase.slice(0, -1);
  }

  const apiBaseUrl = configuredBase.startsWith("/")
    ? `${window.location.origin}${configuredBase}`
    : configuredBase;

  try {
    return new URL(imagePath, apiBaseUrl).toString();
  } catch {
    return "";
  }
}

function Profile() {
  const { user, refreshProfile } = useAuth();

  const [profile, setProfile] = useState({
    firstName: "",
    lastName: "",
    phoneNumber: "",
  });

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [selectedImage, setSelectedImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");

  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const [profileError, setProfileError] = useState("");
  const [profileSuccess, setProfileSuccess] = useState("");
  const [imageError, setImageError] = useState("");
  const [imageSuccess, setImageSuccess] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  useEffect(() => {
    setProfile({
      firstName: user?.firstName || "",
      lastName: user?.lastName || "",
      phoneNumber: user?.phoneNumber || "",
    });
  }, [user]);

  useEffect(() => {
    if (!selectedImage) {
      setPreviewUrl("");
      return;
    }

    const objectUrl = URL.createObjectURL(selectedImage);
    setPreviewUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedImage]);

  const updateField = (field, value) => {
    setProfile((current) => ({
      ...current,
      [field]: value,
    }));

    setProfileError("");
    setProfileSuccess("");
  };

  const handleProfileSave = async (event) => {
    event.preventDefault();

    if (savingProfile) return;

    setSavingProfile(true);
    setProfileError("");
    setProfileSuccess("");

    try {
      await userApi.updateProfile({
        firstName: profile.firstName.trim(),
        lastName: profile.lastName.trim(),
        phoneNumber: profile.phoneNumber.trim() || null,
      });

      await refreshProfile();

      setProfileSuccess("Your profile has been updated successfully.");
    } catch (error) {
      setProfileError(getErrorMessage(error));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleImageSelection = (event) => {
    const file = event.target.files?.[0];

    setImageError("");
    setImageSuccess("");

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setImageError("Choose a JPG, PNG, or WebP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setImageError("Profile picture must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }

    setSelectedImage(file);
  };

  const handleImageUpload = async () => {
    if (!selectedImage || uploadingImage) return;

    setUploadingImage(true);
    setImageError("");
    setImageSuccess("");

    try {
      await userApi.uploadProfilePicture(selectedImage, user?._id);
      await refreshProfile();

      setSelectedImage(null);
      setImageSuccess("Your profile picture has been updated.");
    } catch (error) {
      setImageError(getErrorMessage(error));
    } finally {
      setUploadingImage(false);
    }
  };

  const handlePasswordChange = async (event) => {
    event.preventDefault();

    if (changingPassword) return;

    setPasswordError("");
    setPasswordSuccess("");

    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirmation do not match.");
      return;
    }

    if (newPassword.length < 8) {
      setPasswordError("New password must contain at least 8 characters.");
      return;
    }

    setChangingPassword(true);

    try {
      await userApi.changePassword({
        currentPassword,
        newPassword,
      });

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      setPasswordSuccess(
        "Password changed successfully. Please log in again."
      );
    } catch (error) {
      setPasswordError(getErrorMessage(error));
    } finally {
      setChangingPassword(false);
    }
  };

  const firstName = profile.firstName || "User";
  const lastName = profile.lastName || "";
  const avatar =
    previewUrl || resolveProfileImageUrl(user?.profileImage);

  return (
    <MainLayout
      title="Profile"
      description="Manage your personal information and account security."
    >
      <div className="mx-auto w-full max-w-[1100px] space-y-6">
        <section>
          <h2 className="text-xl font-semibold text-navy-900">
            Your profile
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            Update your personal details and account credentials.
          </p>
        </section>

        <Card>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="relative flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-full bg-navy-900 text-2xl font-semibold text-white">
              {avatar ? (
                <img
                  src={avatar}
                  alt="Profile"
                  className="h-full w-full object-cover"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                getInitials(profile.firstName, profile.lastName)
              )}
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="text-lg font-semibold text-navy-900">
                {[firstName, lastName].filter(Boolean).join(" ")}
              </h3>

              <p className="mt-1 break-all text-sm text-text-secondary">
                {user?.email || ""}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-default border border-border-default bg-surface px-4 py-2.5 text-sm font-medium text-navy-900 transition-colors hover:bg-canvas">
                  <Camera size={16} aria-hidden="true" />
                  Choose picture
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageSelection}
                    className="sr-only"
                  />
                </label>

                {selectedImage && (
                  <Button
                    onClick={handleImageUpload}
                    loading={uploadingImage}
                    disabled={uploadingImage}
                  >
                    Upload picture
                  </Button>
                )}
              </div>

              {selectedImage && (
                <p className="mt-2 break-all text-xs text-text-secondary">
                  Selected: {selectedImage.name}
                </p>
              )}

              {imageError && (
                <p className="mt-2 text-sm text-expense" role="alert">
                  {imageError}
                </p>
              )}

              {imageSuccess && (
                <p className="mt-2 text-sm text-income-text" role="status">
                  {imageSuccess}
                </p>
              )}
            </div>
          </div>
        </Card>

        <Card>
          <div className="mb-6 flex items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-navy-50 text-navy-900">
              <UserRound size={19} aria-hidden="true" />
            </div>

            <div>
              <h3 className="text-base font-semibold text-navy-900">
                Personal information
              </h3>
              <p className="mt-1 text-sm text-text-secondary">
                Update the personal information associated with your account.
              </p>
            </div>
          </div>

          {profileError && (
            <div
              role="alert"
              className="mb-4 rounded-lg border border-expense bg-expense-subtle px-4 py-3 text-sm text-expense-text"
            >
              {profileError}
            </div>
          )}

          {profileSuccess && (
            <div
              role="status"
              className="mb-4 rounded-lg border border-income bg-income-subtle px-4 py-3 text-sm text-income-text"
            >
              {profileSuccess}
            </div>
          )}

          <form onSubmit={handleProfileSave} className="space-y-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Input
                label="First name"
                value={profile.firstName}
                onChange={(event) =>
                  updateField("firstName", event.target.value)
                }
                required
                maxLength={100}
                placeholder="Enter your first name"
              />

              <Input
                label="Last name"
                value={profile.lastName}
                onChange={(event) =>
                  updateField("lastName", event.target.value)
                }
                required
                maxLength={100}
                placeholder="Enter your last name"
              />

              <Input
                label="Email address"
                type="email"
                value={user?.email || ""}
                readOnly
                hint="Your email address cannot be changed here."
              />

              <Input
                label="Phone number"
                type="tel"
                value={profile.phoneNumber}
                onChange={(event) =>
                  updateField("phoneNumber", event.target.value)
                }
                maxLength={20}
                placeholder="Enter your phone number"
              />
            </div>

            <div className="flex justify-end border-t border-border-subtle pt-5">
              <Button
                type="submit"
                loading={savingProfile}
                disabled={savingProfile}
              >
                <Save size={16} aria-hidden="true" />
                Save profile
              </Button>
            </div>
          </form>
        </Card>

        <Card>
          <div className="mb-6 flex items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-navy-50 text-navy-900">
              <KeyRound size={19} aria-hidden="true" />
            </div>

            <div>
              <h3 className="text-base font-semibold text-navy-900">
                Change password
              </h3>
              <p className="mt-1 text-sm text-text-secondary">
                Use your current password to set a new one.
              </p>
            </div>
          </div>

          {passwordError && (
            <div
              role="alert"
              className="mb-4 rounded-lg border border-expense bg-expense-subtle px-4 py-3 text-sm text-expense-text"
            >
              {passwordError}
            </div>
          )}

          {passwordSuccess && (
            <div
              role="status"
              className="mb-4 rounded-lg border border-income bg-income-subtle px-4 py-3 text-sm text-income-text"
            >
              {passwordSuccess}
            </div>
          )}

          <form onSubmit={handlePasswordChange} className="space-y-5">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <Input
                label="Current password"
                type="password"
                value={currentPassword}
                onChange={(event) =>
                  setCurrentPassword(event.target.value)
                }
                required
                autoComplete="current-password"
                placeholder="Enter current password"
                wrapperClassName="md:col-span-2"
              />

              <Input
                label="New password"
                type="password"
                value={newPassword}
                onChange={(event) =>
                  setNewPassword(event.target.value)
                }
                required
                minLength={8}
                maxLength={100}
                autoComplete="new-password"
                placeholder="Enter new password"
              />

              <Input
                label="Confirm new password"
                type="password"
                value={confirmPassword}
                onChange={(event) =>
                  setConfirmPassword(event.target.value)
                }
                required
                minLength={8}
                maxLength={100}
                autoComplete="new-password"
                placeholder="Confirm new password"
              />
            </div>

            <div className="flex justify-end border-t border-border-subtle pt-5">
              <Button
                type="submit"
                loading={changingPassword}
                disabled={changingPassword}
              >
                <KeyRound size={16} aria-hidden="true" />
                Change password
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </MainLayout>
  );
}

export default Profile;
