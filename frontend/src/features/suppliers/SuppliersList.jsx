import React from 'react';
import { Truck } from 'lucide-react';
import { PartnerList } from '../partners/PartnerList.jsx';

export const SuppliersList = () => (
  <PartnerList
    title="Suppliers"
    subtitle="Manage supplier master data for goods receipt."
    breadcrumb="Dashboard / Suppliers"
    resourcePath="suppliers"
    permissionPrefix="suppliers"
    queryKey="suppliers"
    Icon={Truck}
  />
);

export default SuppliersList;
