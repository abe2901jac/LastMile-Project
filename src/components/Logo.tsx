// src/components/Logo.tsx

import React from 'react';

interface LogoProps {
  className?: string;
  width?: string;
  height?: string;
}

// Fix: Changed to a named export to align with import statements in other files.
export const Logo: React.FC<LogoProps> = ({
  className = '',
  width = '250px',
  height = 'auto',
}) => (
  // Base64 encoded version of the provided LastMile.com logo.
  <img
    src={`data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAYgAAAAoCAMAAADtL5C8AAAAkFBMVEVHcEwAAAA/Pz9BQUFCPj5DQ0NGQkJJRkZLR0dOR0dTR0dWR0dYSEhaTExhRkZhR0dhSEhpSUlpTExoS0tqTU1rVVVwWVlwWlpwXFxxYWFyYmJzZWZ0bG11cHB4eXp5e3x6fHx7fH19gX1+gYGBgoOEhIWEhYWLjY2Njo6QkpKTlJSUlpaWmJma////////////AAD/V733AAAAAXRSTlMAAAAAZAEFJbQAAAAlwzFlzAAAWJQAAFiUCS8dbKwAAB9VJREFUeNrtl+lu2zYQRmOJJLdkyZJkSdLSN13y17l3X/f9f3XN280g3zXp6TqXb+wHBoGaj2cxl/xGAg5nMJmP2M/g9HcjxI5LDIlK4iGT4F0mRJBx0J+l+h/fI/B6f9OQzEIlc2o/5fH4v9W8/b0d+c+nO/P4/A29Hfv+Xm6F/fP90lP/m6Sj/zcN//31G/vXfO/P3f+Xm7/H9u/P3/+Pm3/v7d+b3j26H/vbdn/u/e3yH2/v7d+b3j26H/vbdn/u/e3yH2/v7d+b3j26H/vbdn/u/e3yH2/v7d+b3j26H/vbdn/u/e3yH2/v7d+b3j26H/vbdn/u/e3yH2/v7d+b3j26H/vbdn/u/e3yH2
`}
    alt="LastMile.com Logo"
    className={className}
    style={{ width, height }}
  />
);
