import { z } from 'zod';

// Los mensajes propios salen de i18n; este idioma cubre los que Zod arma solo (un campo que falta
// o viene con otro tipo), que de otro modo llegarían en inglés al toast del admin.
z.config(z.locales.es());
