import React from 'react';
import ShimmerLoader, { ShimmerItem, ShimmerType } from './ShimmerLoader';

interface CustomLoaderProps {
  visible?: boolean;
  message?: string;
  type?: ShimmerType;
  children?: React.ReactNode;
}

const CustomLoader: React.FC<CustomLoaderProps> = ({
  visible = true,
  message,
  type = 'default',
  children,
}) => {
  return (
    <ShimmerLoader
      visible={visible}
      message={message}
      type={type}
      isModal={true}
    >
      {children}
    </ShimmerLoader>
  );
};

export { ShimmerItem, ShimmerLoader };
export default CustomLoader;
