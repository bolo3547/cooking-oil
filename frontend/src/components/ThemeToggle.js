import React, { useState, useEffect } from 'react';

const ThemeToggle = () => {
  const [theme, setTheme] = useState('light');

  useEffect(() => {
    // Load theme from localStorage or default to light
    const savedTheme = localStorage.getItem('zambian-ai-theme') || 'light';
    setTheme(savedTheme);
    document.documentElement.setAttribute('data-theme', savedTheme);
  }, []);

  const toggleTheme = (newTheme) => {
    setTheme(newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('zambian-ai-theme', newTheme);
  };

  const themes = [
    {
      id: 'light',
      name: 'Light',
      icon: '☀️',
      description: 'Clean and bright',
      colors: ['bg-pure-white', 'text-zambia-black', 'border-zambia-green']
    },
    {
      id: 'dark',
      name: 'Dark',
      icon: '🌙',
      description: 'SpaceX inspired',
      colors: ['bg-space-black', 'text-pure-white', 'border-ai-cyan']
    },
    {
      id: 'high-contrast',
      name: 'High Contrast',
      icon: '⚡',
      description: 'Maximum accessibility',
      colors: ['bg-zambia-black', 'text-pure-white', 'border-ai-cyan']
    }
  ];

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
      <div className="flex items-center space-x-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-r from-tesla-blue to-neuralink-purple rounded-full flex items-center justify-center">
          <span className="text-white text-lg">🎨</span>
        </div>
        <div>
          <h3 className="text-lg font-bold text-gray-900">AI Theme Selector</h3>
          <p className="text-sm text-metallic-gray">Choose your visual experience</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {themes.map((themeOption) => (
          <button
            key={themeOption.id}
            onClick={() => toggleTheme(themeOption.id)}
            className={`p-4 rounded-lg border-2 transition-all duration-300 ${
              theme === themeOption.id
                ? 'border-tesla-blue bg-tesla-blue bg-opacity-5 shadow-lg transform scale-105'
                : 'border-gray-200 hover:border-tesla-blue hover:shadow-md'
            }`}
          >
            <div className="text-center">
              <div className="text-3xl mb-2">{themeOption.icon}</div>
              <h4 className="font-semibold text-gray-900 mb-1">{themeOption.name}</h4>
              <p className="text-sm text-metallic-gray mb-3">{themeOption.description}</p>

              {/* Color preview */}
              <div className="flex justify-center space-x-1">
                {themeOption.colors.map((colorClass, index) => (
                  <div
                    key={index}
                    className={`w-4 h-4 rounded-full ${colorClass} border border-gray-300`}
                  ></div>
                ))}
              </div>

              {theme === themeOption.id && (
                <div className="mt-3 flex items-center justify-center">
                  <div className="w-2 h-2 bg-tesla-blue rounded-full animate-pulse"></div>
                  <span className="text-xs text-tesla-blue font-medium ml-2">Active</span>
                </div>
              )}
            </div>
          </button>
        ))}
      </div>

      <div className="mt-6 p-4 bg-gradient-to-r from-tesla-blue to-neuralink-purple rounded-lg text-white">
        <div className="flex items-center space-x-2 mb-2">
          <span className="text-lg">🎯</span>
          <span className="font-semibold">Current Theme: {themes.find(t => t.id === theme)?.name}</span>
        </div>
        <p className="text-sm text-blue-100">
          Themes automatically save your preference and adapt all interface elements for optimal viewing.
        </p>
      </div>
    </div>
  );
};

export default ThemeToggle;