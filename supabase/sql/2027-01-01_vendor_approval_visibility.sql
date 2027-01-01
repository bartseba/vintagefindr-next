-- Produkte erst veröffentlichen, wenn der Händler freigegeben ist (01.01.2027)
--
-- products.is_active = "Produkt ist bereit". Öffentlich sichtbar wird es erst,
-- wenn zusätzlich vendors.status = 'approved' ist. Die View
-- active_vendor_products prüft das bereits; die RLS-Policy auf products
-- ("Anyone can read active products …") nutzt is_product_publicly_visible,
-- die den Status bisher NICHT prüfte. Diese Funktion gleicht das an.
--
-- Eigene Lesezugriffe von Händlern und Admins laufen über eigene Policies
-- und sind nicht betroffen.
--
-- Im Supabase SQL-Editor ausführen. Idempotent.

CREATE OR REPLACE FUNCTION public.is_product_publicly_visible(p_vendor_id uuid, p_is_active boolean, p_deleted boolean)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = public
AS $function$
BEGIN
  IF NOT p_is_active OR p_deleted THEN
    RETURN false;
  END IF;

  RETURN EXISTS (
    SELECT 1
    FROM vendors v
    WHERE v.id = p_vendor_id
      AND v.status = 'approved'
      AND v.is_active = true
      AND v.deleted = false
      AND (v.requires_package = false OR vendor_has_active_package(v.id) = true)
  );
END;
$function$;

-- Kontrolle: sichtbare Produkte pro Händler-Status (als Besucher-Regel ausgewertet)
-- SELECT v.store_name, v.status,
--        count(*) FILTER (WHERE public.is_product_publicly_visible(p.vendor_id, p.is_active, p.deleted)) AS sichtbar,
--        count(*) FILTER (WHERE p.is_active AND NOT p.deleted) AS aktiv
-- FROM products p JOIN vendors v ON v.id = p.vendor_id
-- GROUP BY 1, 2 ORDER BY 3 DESC;

-- Rollback (alte Definition ohne Status-Prüfung):
-- CREATE OR REPLACE FUNCTION public.is_product_publicly_visible(p_vendor_id uuid, p_is_active boolean, p_deleted boolean)
--  RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
-- AS $function$
-- BEGIN
--   IF NOT p_is_active OR p_deleted THEN RETURN false; END IF;
--   RETURN EXISTS (SELECT 1 FROM vendors v WHERE v.id = p_vendor_id AND v.is_active = true
--     AND v.deleted = false AND (v.requires_package = false OR vendor_has_active_package(v.id) = true));
-- END;
-- $function$;
