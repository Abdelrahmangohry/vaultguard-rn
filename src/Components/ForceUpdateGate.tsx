import React, { useEffect, useState } from 'react';
import {
  checkForceUpdateStatus,
  type ForceUpdateCheckResult,
} from '../Services/ForceUpdateService';
import { ForceUpdateScreen } from '../Screens/ForceUpdateScreen';

export interface ForceUpdateGateProps {
  children: React.ReactNode;
}

export const ForceUpdateGate: React.FC<ForceUpdateGateProps> = ({ children }) => {
  const [updateStatus, setUpdateStatus] = useState<ForceUpdateCheckResult | null>(null);

  useEffect(() => {
    let active = true;
    void checkForceUpdateStatus().then(result => {
      if (active) {
        setUpdateStatus(result);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  if (updateStatus?.isMandatoryUpdate) {
    return <ForceUpdateScreen status={updateStatus} />;
  }

  return <>{children}</>;
};
