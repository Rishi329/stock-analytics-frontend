'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  User, 
  Lock, 
  Palette, 
  Bell, 
  Shield, 
  CreditCard, 
  Smartphone, 
  Eye,
  EyeOff,
  Check,
  Moon,
  Sun,
  Zap,
  Save,
  AlertTriangle
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import toast from 'react-hot-toast';

interface SettingsSection {
  id: string;
  title: string;
  icon: any;
  badge?: string;
}

export default function AccountSettings() {
  const [activeSection, setActiveSection] = useState('profile');
  const [showPassword, setShowPassword] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [twoFAEnabled, setTwoFAEnabled] = useState(false);
  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    sms: false,
    trading: true,
    news: true,
    security: true,
  });

  const [profile, setProfile] = useState({
    firstName: 'Alex',
    lastName: 'Chen',
    email: 'alex@example.com',
    username: 'alextrader',
    bio: '💎 Diamond hands trader | 🚀 To the moon and beyond!',
    location: 'San Francisco, CA',
    timezone: 'America/Los_Angeles',
  });

  const sections: SettingsSection[] = [
    { id: 'profile', title: 'Profile', icon: User },
    { id: 'security', title: 'Security', icon: Shield, badge: '2FA' },
    { id: 'notifications', title: 'Notifications', icon: Bell },
    { id: 'appearance', title: 'Appearance', icon: Palette },
    { id: 'billing', title: 'Billing', icon: CreditCard, badge: 'PRO' },
    { id: 'privacy', title: 'Privacy', icon: Lock },
  ];

  const handleSave = (section: string) => {
    toast.success(`${section} settings saved! 🎉`, {
      style: {
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        borderRadius: '12px',
      },
    });
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const cardVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.5,
      },
    },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="min-h-screen bg-gradient-to-br from-background via-background to-purple-50 dark:to-purple-950/10 p-6"
    >
      <div className="max-w-7xl mx-auto">
        <motion.div variants={cardVariants} className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">Account Settings</h1>
          <p className="text-muted-foreground text-lg">
            Manage your account preferences and security settings
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Navigation */}
          <motion.div variants={cardVariants} className="lg:col-span-1">
            <Card className="border sticky top-6">
              <CardContent className="p-6">
                <nav className="space-y-2">
                  {sections.map((section) => {
                    const Icon = section.icon;
                    return (
                      <motion.button
                        key={section.id}
                        whileHover={{ scale: 1.02, x: 4 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setActiveSection(section.id)}
                        className={`w-full flex items-center gap-3 p-3 rounded-2xl text-left transition-all duration-300 ${
                          activeSection === section.id
                            ? 'bg-primary/20 text-primary border border-primary/30'
                            : 'hover:bg-muted/50'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                        <span className="flex-1 font-medium">{section.title}</span>
                        {section.badge && (
                          <Badge variant="secondary" className="text-xs">
                            {section.badge}
                          </Badge>
                        )}
                      </motion.button>
                    );
                  })}
                </nav>
              </CardContent>
            </Card>
          </motion.div>

          {/* Settings Content */}
          <motion.div variants={cardVariants} className="lg:col-span-3">
            {/* Profile Settings */}
            {activeSection === 'profile' && (
              <Card className="border">
                <CardHeader>
                  <CardTitle className="text-foreground flex items-center gap-2">
                    <User className="w-6 h-6" />
                    Profile Information
                  </CardTitle>
                  <CardDescription>
                    Update your personal information and trading preferences
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="firstName">First Name</Label>
                      <Input
                        id="firstName"
                        value={profile.firstName}
                        onChange={(e) => setProfile(prev => ({ ...prev, firstName: e.target.value }))}
                        className="bg-background/50 border-primary/20 focus:border-primary"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName">Last Name</Label>
                      <Input
                        id="lastName"
                        value={profile.lastName}
                        onChange={(e) => setProfile(prev => ({ ...prev, lastName: e.target.value }))}
                        className="bg-background/50 border-primary/20 focus:border-primary"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      value={profile.email}
                      onChange={(e) => setProfile(prev => ({ ...prev, email: e.target.value }))}
                      className="bg-background/50 border-primary/20 focus:border-primary"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="username">Username</Label>
                    <Input
                      id="username"
                      value={profile.username}
                      onChange={(e) => setProfile(prev => ({ ...prev, username: e.target.value }))}
                      className="bg-background/50 border-primary/20 focus:border-primary"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="bio">Bio</Label>
                    <Input
                      id="bio"
                      value={profile.bio}
                      onChange={(e) => setProfile(prev => ({ ...prev, bio: e.target.value }))}
                      className="bg-background/50 border-primary/20 focus:border-primary"
                      placeholder="Tell us about your trading style..."
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="location">Location</Label>
                      <Input
                        id="location"
                        value={profile.location}
                        onChange={(e) => setProfile(prev => ({ ...prev, location: e.target.value }))}
                        className="bg-background/50 border-primary/20 focus:border-primary"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="timezone">Timezone</Label>
                      <Select value={profile.timezone} onValueChange={(value) => setProfile(prev => ({ ...prev, timezone: value }))}>
                        <SelectTrigger className="bg-background/50 border-primary/20">
                          <SelectValue placeholder="Select timezone" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="America/Los_Angeles">Pacific Time (PT)</SelectItem>
                          <SelectItem value="America/New_York">Eastern Time (ET)</SelectItem>
                          <SelectItem value="America/Chicago">Central Time (CT)</SelectItem>
                          <SelectItem value="Europe/London">GMT</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <Button onClick={() => handleSave('Profile')} className="bg-gradient-to-r from-purple to-pink text-white border-0">
                    <Save className="w-4 h-4 mr-2" />
                    Save Changes
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Security Settings */}
            {activeSection === 'security' && (
              <div className="space-y-6">
                <Card className="border">
                  <CardHeader>
                    <CardTitle className="text-foreground flex items-center gap-2">
                      <Shield className="w-6 h-6" />
                      Security & Authentication
                    </CardTitle>
                    <CardDescription>
                      Keep your account secure with these settings
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-green/10 to-emerald-500/10 border border-green/20">
                        <div className="flex items-center gap-3">
                          <Smartphone className="w-5 h-5 text-green" />
                          <div>
                            <h3 className="font-medium">Two-Factor Authentication</h3>
                            <p className="text-sm text-muted-foreground">
                              Add an extra layer of security to your account
                            </p>
                          </div>
                        </div>
                        <Switch
                          checked={twoFAEnabled}
                          onCheckedChange={setTwoFAEnabled}
                        />
                      </div>

                      {twoFAEnabled && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          className="p-4 bg-primary/10 rounded-2xl border border-primary/20"
                        >
                          <p className="text-sm mb-2">
                            Scan this QR code with your authenticator app:
                          </p>
                          <div className="w-32 h-32 bg-white rounded-lg flex items-center justify-center">
                            <div className="text-xs text-gray-500">QR Code</div>
                          </div>
                        </motion.div>
                      )}
                    </div>

                    <Separator />

                    <div className="space-y-4">
                      <h3 className="font-medium">Change Password</h3>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="currentPassword">Current Password</Label>
                          <div className="relative">
                            <Input
                              id="currentPassword"
                              type={showPassword ? 'text' : 'password'}
                              className="bg-background/50 border-primary/20 focus:border-primary pr-10"
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="absolute right-2 top-1/2 transform -translate-y-1/2"
                              onClick={() => setShowPassword(!showPassword)}
                            >
                              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </Button>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="newPassword">New Password</Label>
                          <Input
                            id="newPassword"
                            type="password"
                            className="bg-background/50 border-primary/20 focus:border-primary"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="confirmPassword">Confirm New Password</Label>
                          <Input
                            id="confirmPassword"
                            type="password"
                            className="bg-background/50 border-primary/20 focus:border-primary"
                          />
                        </div>
                      </div>
                    </div>

                    <Button onClick={() => handleSave('Security')} className="bg-gradient-to-r from-purple to-pink text-white border-0">
                      <Save className="w-4 h-4 mr-2" />
                      Update Security Settings
                    </Button>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Notifications Settings */}
            {activeSection === 'notifications' && (
              <Card className="border">
                <CardHeader>
                  <CardTitle className="text-foreground flex items-center gap-2">
                    <Bell className="w-6 h-6" />
                    Notification Preferences
                  </CardTitle>
                  <CardDescription>
                    Choose how you want to be notified about your trades and market updates
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    {[
                      { key: 'email', label: 'Email Notifications', desc: 'Receive notifications via email' },
                      { key: 'push', label: 'Push Notifications', desc: 'Browser and mobile push notifications' },
                      { key: 'sms', label: 'SMS Notifications', desc: 'Text message alerts for critical updates' },
                      { key: 'trading', label: 'Trading Alerts', desc: 'Notifications about your trades and positions' },
                      { key: 'news', label: 'Market News', desc: 'Breaking news and market updates' },
                      { key: 'security', label: 'Security Alerts', desc: 'Login attempts and security notifications' },
                    ].map((item) => (
                      <div key={item.key} className="flex items-center justify-between p-4 rounded-2xl bg-card/50 border border-border/50">
                        <div>
                          <h3 className="font-medium">{item.label}</h3>
                          <p className="text-sm text-muted-foreground">{item.desc}</p>
                        </div>
                        <Switch
                          checked={notifications[item.key as keyof typeof notifications]}
                          onCheckedChange={(checked) =>
                            setNotifications(prev => ({ ...prev, [item.key]: checked }))
                          }
                        />
                      </div>
                    ))}
                  </div>

                  <Button onClick={() => handleSave('Notifications')} className="bg-gradient-to-r from-purple to-pink text-white border-0">
                    <Save className="w-4 h-4 mr-2" />
                    Save Notification Settings
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Appearance Settings */}
            {activeSection === 'appearance' && (
              <Card className="border">
                <CardHeader>
                  <CardTitle className="text-foreground flex items-center gap-2">
                    <Palette className="w-6 h-6" />
                    Appearance & Themes
                  </CardTitle>
                  <CardDescription>
                    Customize the look and feel of your dashboard
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 rounded-2xl bg-card/50 border border-border/50">
                      <div className="flex items-center gap-3">
                        {darkMode ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                        <div>
                          <h3 className="font-medium">Dark Mode</h3>
                          <p className="text-sm text-muted-foreground">
                            Toggle between light and dark themes
                          </p>
                        </div>
                      </div>
                      <Switch
                        checked={darkMode}
                        onCheckedChange={setDarkMode}
                      />
                    </div>

                    <div className="space-y-3">
                      <h3 className="font-medium">Theme Colors</h3>
                      <div className="grid grid-cols-4 gap-3">
                        {[
                          { name: 'Purple Haze', colors: 'from-purple-500 to-pink-500' },
                          { name: 'Ocean Blue', colors: 'from-blue-500 to-cyan-500' },
                          { name: 'Sunset', colors: 'from-orange-500 to-red-500' },
                          { name: 'Forest', colors: 'from-green-500 to-emerald-500' },
                        ].map((theme) => (
                          <motion.button
                            key={theme.name}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className={`p-3 rounded-2xl bg-gradient-to-r ${theme.colors} text-white font-medium text-sm`}
                          >
                            {theme.name}
                          </motion.button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <Button onClick={() => handleSave('Appearance')} className="bg-gradient-to-r from-purple to-pink text-white border-0">
                    <Save className="w-4 h-4 mr-2" />
                    Apply Theme Settings
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Billing Settings */}
            {activeSection === 'billing' && (
              <Card className="border">
                <CardHeader>
                  <CardTitle className="text-foreground flex items-center gap-2">
                    <CreditCard className="w-6 h-6" />
                    Billing & Subscription
                  </CardTitle>
                  <CardDescription>
                    Manage your subscription and payment methods
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="p-6 rounded-2xl bg-gradient-to-r from-purple/20 to-pink/20 border border-primary/30">
                    <div className="flex items-center gap-3 mb-4">
                      <Zap className="w-6 h-6 text-primary" />
                      <div>
                        <h3 className="font-bold text-lg">Pro Plan</h3>
                        <p className="text-muted-foreground">Advanced analytics and unlimited trades</p>
                      </div>
                      <Badge className="ml-auto bg-green text-white">Active</Badge>
                    </div>
                    <div className="text-3xl font-bold mb-2">$29.99<span className="text-base font-normal">/month</span></div>
                    <p className="text-sm text-muted-foreground mb-4">Next billing date: March 15, 2024</p>
                    <div className="flex gap-3">
                      <Button variant="outline">Change Plan</Button>
                      <Button variant="outline" className="text-destructive border-destructive">
                        <AlertTriangle className="w-4 h-4 mr-2" />
                        Cancel Subscription
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="font-medium">Payment Methods</h3>
                    <div className="p-4 rounded-2xl bg-card/50 border border-border/50">
                      <div className="flex items-center gap-3">
                        <CreditCard className="w-5 h-5" />
                        <div>
                          <p className="font-medium">•••• •••• •••• 4242</p>
                          <p className="text-sm text-muted-foreground">Expires 12/25</p>
                        </div>
                        <Badge className="ml-auto">Primary</Badge>
                      </div>
                    </div>
                  </div>

                  <Button onClick={() => handleSave('Billing')} className="bg-gradient-to-r from-purple to-pink text-white border-0">
                    <Save className="w-4 h-4 mr-2" />
                    Update Billing Info
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Privacy Settings */}
            {activeSection === 'privacy' && (
              <Card className="border">
                <CardHeader>
                  <CardTitle className="text-foreground flex items-center gap-2">
                    <Lock className="w-6 h-6" />
                    Privacy & Data
                  </CardTitle>
                  <CardDescription>
                    Control your data and privacy preferences
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    {[
                      { label: 'Profile Visibility', desc: 'Make your profile visible to other users' },
                      { label: 'Trading Data Sharing', desc: 'Share anonymized trading data for platform improvements' },
                      { label: 'Marketing Communications', desc: 'Receive promotional emails and offers' },
                      { label: 'Data Analytics', desc: 'Allow usage analytics to improve your experience' },
                    ].map((item, index) => (
                      <div key={index} className="flex items-center justify-between p-4 rounded-2xl bg-card/50 border border-border/50">
                        <div>
                          <h3 className="font-medium">{item.label}</h3>
                          <p className="text-sm text-muted-foreground">{item.desc}</p>
                        </div>
                        <Switch defaultChecked={index < 2} />
                      </div>
                    ))}
                  </div>

                  <div className="p-4 rounded-2xl bg-destructive/10 border border-destructive/20">
                    <h3 className="font-medium text-destructive mb-2">Danger Zone</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      These actions are permanent and cannot be undone.
                    </p>
                    <div className="flex gap-3">
                      <Button variant="outline" className="text-destructive border-destructive">
                        Export Data
                      </Button>
                      <Button variant="outline" className="text-destructive border-destructive">
                        Delete Account
                      </Button>
                    </div>
                  </div>

                  <Button onClick={() => handleSave('Privacy')} className="bg-gradient-to-r from-purple to-pink text-white border-0">
                    <Save className="w-4 h-4 mr-2" />
                    Save Privacy Settings
                  </Button>
                </CardContent>
              </Card>
            )}
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}