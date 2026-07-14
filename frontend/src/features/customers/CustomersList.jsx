import React from 'react';
import { Contact } from 'lucide-react';
import { PartnerList } from '../partners/PartnerList.jsx';

export const CustomersList = () => (
  <PartnerList
    title="Customers"
    subtitle="Manage customer master data for goods issue."
    breadcrumb="Dashboard / Customers"
    resourcePath="customers"
    permissionPrefix="customers"
    queryKey="customers"
    Icon={Contact}
  />
);

export default CustomersList;
