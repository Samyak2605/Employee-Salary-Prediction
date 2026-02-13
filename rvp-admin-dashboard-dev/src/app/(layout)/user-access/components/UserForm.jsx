"use client";
import { useState } from "react";
import { User, Mail, Lock, Eye, Copy, RefreshCw, UserCheck, Shield } from "lucide-react";

const UserForm = ({ formData, setFormData, roles = [] }) => {
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const generatePassword = () => {
    const chars =
      "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*";
    const password = Array.from({ length: 12 }, () =>
      chars[Math.floor(Math.random() * chars.length)]
    ).join("");

    setFormData({ ...formData, password });
  };

  return (
    <div className="rounded-xl  p-6 mb-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Name */}
        <div>
          <label className="text-sm font-semibold">Full Name *</label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="w-full pl-10 pr-4 py-3 border rounded-lg"
              placeholder="John Doe"
            />
          </div>
        </div>

        {/* Email */}
        <div>
          <label className="text-sm font-semibold">Email *</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full pl-10 pr-10 py-3 border rounded-lg"
              placeholder="john@example.com"
            />
            {formData.email && (
              <Copy
                onClick={() => navigator.clipboard.writeText(formData.email)}
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer hover:text-green-600"
              />
            )}
          </div>
        </div>

        {/* Password */}
        <div>
          <label className="text-sm font-semibold">Password *</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="w-full pl-10 pr-20 py-3 border rounded-lg"
              placeholder="Enter password"
            />

            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex gap-2">
              <RefreshCw
                onClick={generatePassword}
                className="cursor-pointer hover:text-green-600"
              />
              <Eye
                onClick={() => setShowPassword(!showPassword)}
                className="cursor-pointer hover:text-green-600"
              />
            </div>
          </div>
        </div>

        {/* Role */}
        <div>
          <label className="text-sm font-semibold">Role *</label>
          <div className="relative">
            <Shield className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              className="w-full pl-10 pr-4 py-3 border rounded-lg appearance-none bg-white"
            >
              <option value="">Select a role</option>
              {roles.map((role) => {
                const roleLabel = typeof role === 'string' ? role : role.label;
                const roleValue = typeof role === 'string' ? role : role.label;
                return (
                  <option key={roleValue} value={roleValue}>
                    {roleLabel}
                  </option>
                );
              })}
            </select>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserForm;
