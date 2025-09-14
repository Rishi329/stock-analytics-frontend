'use client';

import { useState, useEffect } from 'react';
import { User, Mail, Calendar, Settings, Edit3, Camera, Save, X } from 'lucide-react';

interface UserProfileData {
  displayName: string;
  email: string;
  joinDate: string;
  avatar?: string;
  preferences: {
    theme: 'dark' | 'light';
    defaultExchange: string;
    defaultWatchlist: string[];
    notifications: boolean;
  };
}

interface UserProfileProps {
  user?: any; // Firebase user object
  onClose?: () => void;
}

export default function UserProfile({ user, onClose }: UserProfileProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState<UserProfileData>({
    displayName: user?.displayName || 'Anonymous User',
    email: user?.email || 'user@example.com',
    joinDate: new Date().toISOString().split('T')[0],
    preferences: {
      theme: 'dark',
      defaultExchange: 'NASDAQ',
      defaultWatchlist: ['AAPL', 'GOOGL', 'MSFT'],
      notifications: true
    }
  });

  const [editData, setEditData] = useState<UserProfileData>(profileData);

  // Load profile from localStorage
  useEffect(() => {
    const savedProfile = localStorage.getItem('userProfile');
    if (savedProfile) {
      try {
        const parsed = JSON.parse(savedProfile);
        setProfileData(parsed);
        setEditData(parsed);
      } catch (error) {
        console.error('Error parsing saved profile:', error);
      }
    }
  }, []);

  const handleSave = () => {
    setProfileData(editData);
    localStorage.setItem('userProfile', JSON.stringify(editData));
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditData(profileData);
    setIsEditing(false);
  };

  const handleAvatarUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setEditData(prev => ({ ...prev, avatar: result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 rounded-xl border border-slate-700 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-700">
          <h2 className="text-xl font-bold text-white flex items-center">
            <User className="w-6 h-6 mr-2 text-blue-400" />
            User Profile
          </h2>
          <div className="flex items-center space-x-2">
            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors"
                title="Edit Profile"
              >
                <Edit3 className="w-5 h-5" />
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6">
          {/* Avatar and Basic Info */}
          <div className="flex items-center space-x-6 mb-8">
            <div className="relative">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center overflow-hidden">
                {(isEditing ? editData.avatar : profileData.avatar) ? (
                  <img
                    src={isEditing ? editData.avatar : profileData.avatar}
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-white font-bold text-xl">
                    {getInitials(isEditing ? editData.displayName : profileData.displayName)}
                  </span>
                )}
              </div>
              {isEditing && (
                <label className="absolute bottom-0 right-0 p-1 bg-blue-500 hover:bg-blue-600 rounded-full cursor-pointer transition-colors">
                  <Camera className="w-4 h-4 text-white" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            <div className="flex-1">
              {isEditing ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">
                      Display Name
                    </label>
                    <input
                      type="text"
                      value={editData.displayName}
                      onChange={(e) => setEditData(prev => ({ ...prev, displayName: e.target.value }))}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-400"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      value={editData.email}
                      onChange={(e) => setEditData(prev => ({ ...prev, email: e.target.value }))}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-400"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <h3 className="text-xl font-semibold text-white mb-1">
                    {profileData.displayName}
                  </h3>
                  <p className="text-slate-400 flex items-center mb-2">
                    <Mail className="w-4 h-4 mr-2" />
                    {profileData.email}
                  </p>
                  <p className="text-slate-400 flex items-center">
                    <Calendar className="w-4 h-4 mr-2" />
                    Member since {new Date(profileData.joinDate).toLocaleDateString()}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Preferences */}
          <div className="space-y-6">
            <h4 className="text-lg font-semibold text-white flex items-center">
              <Settings className="w-5 h-5 mr-2 text-blue-400" />
              Preferences
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Theme */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Theme
                </label>
                <select
                  value={isEditing ? editData.preferences.theme : profileData.preferences.theme}
                  onChange={(e) => isEditing && setEditData(prev => ({
                    ...prev,
                    preferences: { ...prev.preferences, theme: e.target.value as 'dark' | 'light' }
                  }))}
                  disabled={!isEditing}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-400 disabled:opacity-50"
                >
                  <option value="dark">Dark Mode</option>
                  <option value="light">Light Mode</option>
                </select>
              </div>

              {/* Default Exchange */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Default Exchange
                </label>
                <select
                  value={isEditing ? editData.preferences.defaultExchange : profileData.preferences.defaultExchange}
                  onChange={(e) => isEditing && setEditData(prev => ({
                    ...prev,
                    preferences: { ...prev.preferences, defaultExchange: e.target.value }
                  }))}
                  disabled={!isEditing}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-400 disabled:opacity-50"
                >
                  <option value="NASDAQ">NASDAQ</option>
                  <option value="NYSE">NYSE</option>
                  <option value="LSE">London Stock Exchange</option>
                  <option value="TSX">Toronto Stock Exchange</option>
                  <option value="NSE">National Stock Exchange India</option>
                </select>
              </div>

              {/* Notifications */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Notifications
                </label>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={isEditing ? editData.preferences.notifications : profileData.preferences.notifications}
                    onChange={(e) => isEditing && setEditData(prev => ({
                      ...prev,
                      preferences: { ...prev.preferences, notifications: e.target.checked }
                    }))}
                    disabled={!isEditing}
                    className="w-4 h-4 text-blue-600 bg-slate-800 border-slate-600 rounded focus:ring-blue-500 disabled:opacity-50"
                  />
                  <span className="ml-2 text-slate-300 text-sm">
                    Receive price alerts and updates
                  </span>
                </div>
              </div>

              {/* Default Watchlist */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Default Watchlist
                </label>
                <div className="flex flex-wrap gap-2">
                  {(isEditing ? editData.preferences.defaultWatchlist : profileData.preferences.defaultWatchlist).map((symbol, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 bg-blue-600/20 border border-blue-500/50 rounded text-blue-400 text-sm flex items-center"
                    >
                      {symbol}
                      {isEditing && (
                        <button
                          onClick={() => setEditData(prev => ({
                            ...prev,
                            preferences: {
                              ...prev.preferences,
                              defaultWatchlist: prev.preferences.defaultWatchlist.filter((_, i) => i !== index)
                            }
                          }))}
                          className="ml-1 text-red-400 hover:text-red-300"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </span>
                  ))}
                  {isEditing && (
                    <button
                      onClick={() => {
                        const symbol = prompt('Enter stock symbol:');
                        if (symbol && symbol.trim()) {
                          setEditData(prev => ({
                            ...prev,
                            preferences: {
                              ...prev.preferences,
                              defaultWatchlist: [...prev.preferences.defaultWatchlist, symbol.trim().toUpperCase()]
                            }
                          }));
                        }
                      }}
                      className="px-2 py-1 border border-slate-600 border-dashed rounded text-slate-400 text-sm hover:border-blue-500 hover:text-blue-400 transition-colors"
                    >
                      + Add Symbol
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            {isEditing && (
              <div className="flex items-center justify-end space-x-3 pt-6 border-t border-slate-700">
                <button
                  onClick={handleCancel}
                  className="px-4 py-2 text-slate-400 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors flex items-center space-x-2"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Changes</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}