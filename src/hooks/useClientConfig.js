import { useMemo, useState } from "react";
import { clientConfigs, defaultClientId } from "../config/clientConfig";

export default function useClientConfig() {
  const [clientId, setClientId] = useState(defaultClientId);

  const config = useMemo(() => clientConfigs[clientId] || clientConfigs[defaultClientId], [clientId]);

  const clientOptions = useMemo(
    () =>
      Object.values(clientConfigs).map((item) => ({
        value: item.id,
        label: item.clientName,
      })),
    [],
  );

  return {
    clientId,
    setClientId,
    config,
    clientOptions,
  };
}
