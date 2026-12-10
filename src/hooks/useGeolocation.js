import { useCallback, useRef, useState } from "react";

export default function useGeolocation() {
  const [coordinates, setCoordinates] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const requestId = useRef(0);

  const getLocation = useCallback(() => {
    const currentRequest = ++requestId.current;

    setLoading(true);
    setError(null);

    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        const locationError = new Error(
          "Your browser does not support geolocation."
        );
        locationError.code = 0;

        setError(locationError);
        setLoading(false);
        reject(locationError);
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const result = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          };

          if (currentRequest === requestId.current) {
            setCoordinates(result);
            setLoading(false);
          }

          resolve(result);
        },
        (locationError) => {
          if (currentRequest === requestId.current) {
            setError(locationError);
            setLoading(false);
          }

          reject(locationError);
        },
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 30000,
        }
      );
    });
  }, []);

  return {
    coordinates,
    loading,
    error,
    getLocation,
  };
}