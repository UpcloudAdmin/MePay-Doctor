import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import ShimmerLoader from './ShimmerLoader';
import { hideLoader } from '../../features/home/homeSlice';

const GlobalLoader = () => {
  const loader = useSelector((state) => state?.home?.loader);
  const dispatch = useDispatch();

  useEffect(() => {
    let timer;
    if (loader?.isLoading) {
      // Auto-dismiss safety timeout after 5 seconds to prevent any hanging screens
      timer = setTimeout(() => {
        dispatch(hideLoader());
      }, 5000);
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [loader?.isLoading, dispatch]);

  if (!loader?.isLoading) {
    return null;
  }

  return (
    <ShimmerLoader
      visible={true}
      message={loader?.loadingMessage || 'Loading...'}
      type={loader?.loaderType || 'default'}
      isModal={false}
    />
  );
};

export default GlobalLoader;
