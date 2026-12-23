import { Badge } from "flowbite-react";
import { HiWifi, HiStatusOffline } from "react-icons/hi";
import type { ConnectionStatus } from "../types/lore";

interface ConnectionBadgeProps {
  status: ConnectionStatus;
}

export function ConnectionBadge({ status }: ConnectionBadgeProps) {
  if (status === "CONNECTED") {
    return (
      <Badge color="success" icon={HiWifi}>
        Połączono
      </Badge>
    );
  }
  if (status === "CONNECTING") {
    return <Badge color="warning">Łączenie...</Badge>;
  }
  return (
    <Badge color="failure" icon={HiStatusOffline}>
      Rozłączono
    </Badge>
  );
}
