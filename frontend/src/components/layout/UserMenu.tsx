import { Button } from '../ui/Button';
import { useAuth } from '../../hooks/useAuth';
import { IconAdminLogout, IconCadeado } from '../icons/SipmaIcons';

export function UserMenu() {
  const { usuario, logout } = useAuth();
  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="inline-flex items-center gap-1.5 font-medium">
        <IconCadeado size={14} className="text-amber-300" />
        <span>{usuario?.nome}</span>
      </span>
      <Button className="inline-flex items-center gap-1.5 bg-white/10" onClick={logout}>
        <IconAdminLogout size={14} />
        <span>Sair</span>
      </Button>
    </div>
  );
}
