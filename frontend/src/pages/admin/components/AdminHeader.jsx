import { useOutletContext } from 'react-router-dom';
import Header from '../../../components/Header';

export default function AdminHeader({ toggleSidebar: propToggle }) {
  const outlet = useOutletContext();
  const toggleSidebar = propToggle ?? outlet?.toggleSidebar ?? (() => {});

  return (
    <Header
      toggleSidebar={toggleSidebar}
      searchPlaceholder="Rechercher dans la plateforme..."
      profileRoute="/admin/profile"
    />
  );
}
