import { useEffect, useState } from "react";
import { Badge } from "@astryxdesign/core/Badge";\nimport { Icon } from "@astryxdesign/core/Icon";
import { Button } from "@astryxdesign/core/Button";
import { FileInput } from "@astryxdesign/core/FileInput";
import { MultiSelector } from "@astryxdesign/core/MultiSelector";
import { Heading, Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Selector } from "@astryxdesign/core/Selector";
import { Tab, TabList } from "@astryxdesign/core/TabList";
import { Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow } from "@astryxdesign/core/Table";
import { HStack } from "@astryxdesign/core/HStack";
import { VStack } from "@astryxdesign/core/VStack";
import { contactsApi, type BusinessPartnerDetail, type BusinessPartnerInput, type BusinessPartnerListItem } from "../api";

type View = "list" | "create" | "detail";
type DetailTab = "overview" | "general" | "contacts" | "addresses" | "business" | "company" | "sales" | "purchasing" | "financial" | "documents" | "notes";
const roleOptions = [
  {value:"customer",label:"客户"},{value:"supplier",label:"供应商"},
  {value:"agent",label:"代理商"},{value:"distributor",label:"经销商"},{value:"other",label:"其他"}
];
const typeOptions = [{value:"company",label:"企业"},{value:"individual",label:"个人"}];
const statusOptions = [{value:"",label:"全部状态"},{value:"active",label:"启用"},{value:"inactive",label:"停用"},{value:"blocked",label:"已冻结"}];
const countryOptions=[{value:"CN",label:"中国"},{value:"US",label:"美国"},{value:"JP",label:"日本"},{value:"DE",label:"德国"},{value:"GB",label:"英国"},{value:"FR",label:"法国"},{value:"IT",label:"意大利"},{value:"ES",label:"西班牙"},{value:"NL",label:"荷兰"},{value:"BE",label:"比利时"},{value:"CH",label:"瑞士"},{value:"AT",label:"奥地利"},{value:"SE",label:"瑞典"},{value:"NO",label:"挪威"},{value:"DK",label:"丹麦"},{value:"FI",label:"芬兰"},{value:"PL",label:"波兰"},{value:"CZ",label:"捷克"},{value:"PT",label:"葡萄牙"},{value:"IE",label:"爱尔兰"},{value:"CA",label:"加拿大"},{value:"MX",label:"墨西哥"},{value:"BR",label:"巴西"},{value:"AU",label:"澳大利亚"},{value:"NZ",label:"新西兰"},{value:"SG",label:"新加坡"},{value:"HK",label:"中国香港"},{value:"TW",label:"中国台湾"},{value:"KR",label:"韩国"},{value:"IN",label:"印度"},{value:"TH",label:"泰国"},{value:"VN",label:"越南"},{value:"MY",label:"马来西亚"},{value:"ID",label:"印度尼西亚"},{value:"PH",label:"菲律宾"},{value:"AE",label:"阿联酋"},{value:"SA",label:"沙特阿拉伯"},{value:"TR",label:"土耳其"},{value:"ZA",label:"南非"}];
const currencyOptions=["USD","EUR","CNY","JPY","GBP","CHF","CAD","AUD","NZD","SGD","HKD","TWD","KRW","INR","THB","MYR","IDR","PHP","AED","SAR","TRY","ZAR"].map(value=>({value,label:value}));
const languageOptions=[{value:"zh-CN",label:"简体中文"},{value:"en",label:"英语"},{value:"ja",label:"日语"},{value:"de",label:"德语"},{value:"fr",label:"法语"},{value:"es",label:"西班牙语"},{value:"it",label:"意大利语"},{value:"ko",label:"韩语"},{value:"pt",label:"葡萄牙语"}];
const detailTabs: Array<{value:DetailTab;label:string}> = [
  {value:"overview",label:"概览"},{value:"general",label:"基本资料"},{value:"contacts",label:"联系人"},
  {value:"addresses",label:"地址信息"},{value:"business",label:"业务资料"},{value:"company",label:"公司代码"},{value:"sales",label:"销售范围"},{value:"purchasing",label:"采购组织"},{value:"financial",label:"财务"},
  {value:"documents",label:"文件"},{value:"notes",label:"备注"}
];
const valueText=(value:unknown)=>value===null||value===undefined||value===""?"—":String(value);
const Field=({label,value}:{label:string;value:unknown})=><VStack gap={1}><Text color="secondary">{label}</Text><Text>{valueText(value)}</Text></VStack>;

export default function ContactsPage({onRegisterLogout}:{onRegisterLogout:(handler:(()=>void)|null)=>void}) {
  const [authenticated,setAuthenticated]=useState<boolean|null>(null);
  const [loginPassword,setLoginPassword]=useState("");
  const [loginError,setLoginError]=useState("");
  const [view,setView]=useState<View>("list");
  const [items,setItems]=useState<BusinessPartnerListItem[]>([]);
  const [detail,setDetail]=useState<BusinessPartnerDetail|null>(null);
  const [query,setQuery]=useState("");
  const [role,setRole]=useState("");
  const [status,setStatus]=useState("");
  const [detailTab,setDetailTab]=useState<DetailTab>("overview");
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState("");
  const [editing,setEditing]=useState(false);

  const [partnerType,setPartnerType]=useState("company");
  const [legalName,setLegalName]=useState("");
  const [tradingName,setTradingName]=useState("");
  const [displayName,setDisplayName]=useState("");
  const [searchKeywords,setSearchKeywords]=useState("");
  const [businessStatus,setBusinessStatus]=useState("active");
  const [dunsNumber,setDunsNumber]=useState("");
  const [lei,setLei]=useState("");
  const [formTab,setFormTab]=useState("basic");
  const [roles,setRoles]=useState<string[]>(["customer"]);
  const [country,setCountry]=useState("");
  const [registrationNumber,setRegistrationNumber]=useState("");
  const [industry,setIndustry]=useState("");
  const [website,setWebsite]=useState("");
  const [currency,setCurrency]=useState("USD");
  const [language,setLanguage]=useState("en");
  const [email,setEmail]=useState("");
  const [phone,setPhone]=useState("");
  const [notes,setNotes]=useState("");

  const [personFirst,setPersonFirst]=useState("");
  const [personMiddle,setPersonMiddle]=useState("");
  const [personSalutation,setPersonSalutation]=useState("");
  const [personResponsibility,setPersonResponsibility]=useState("");
  const [personLanguage,setPersonLanguage]=useState("zh-CN");
  const [personMethod,setPersonMethod]=useState("email");
  const [personPrimary,setPersonPrimary]=useState(false);
  const [personStatus,setPersonStatus]=useState("active");
  const [personNotes,setPersonNotes]=useState("");
  const [personLast,setPersonLast]=useState("");
  const [personTitle,setPersonTitle]=useState("");
  const [personDepartment,setPersonDepartment]=useState("");
  const [personEmail,setPersonEmail]=useState("");
  const [personPhone,setPersonPhone]=useState("");
  const [editingPersonId,setEditingPersonId]=useState<string|null>(null);
  const [addressName,setAddressName]=useState("");
  const [addressPurpose,setAddressPurpose]=useState("office");
  const [addressCountry,setAddressCountry]=useState("");
  const [addressCity,setAddressCity]=useState("");
  const [addressStreet,setAddressStreet]=useState("");
  const [addressPostal,setAddressPostal]=useState("");
  const [taxType,setTaxType]=useState("tax");
  const [taxCountry,setTaxCountry]=useState("");
  const [taxIdentifier,setTaxIdentifier]=useState("");
  const [bankName,setBankName]=useState("");
  const [bankCountry,setBankCountry]=useState("");
  const [bankHolder,setBankHolder]=useState("");
  const [bankNumber,setBankNumber]=useState("");
  const [bankIban,setBankIban]=useState("");
  const [bankSwift,setBankSwift]=useState("");
  const [bankCurrency,setBankCurrency]=useState("USD");
  const [customerCategory,setCustomerCategory]=useState("");
  const [customerSegment,setCustomerSegment]=useState("");
  const [salesChannel,setSalesChannel]=useState("direct");
  const [customerTerms,setCustomerTerms]=useState("");
  const [customerIncoterms,setCustomerIncoterms]=useState("");
  const [customerIncotermsLocation,setCustomerIncotermsLocation]=useState("");
  const [customerRegion,setCustomerRegion]=useState("");
  const [customerCreditLimit,setCustomerCreditLimit]=useState("");
  const [customerShipping,setCustomerShipping]=useState("");
  const [customerSince,setCustomerSince]=useState("");
  const [customerLeadSource,setCustomerLeadSource]=useState("");
  const [supplierCategory,setSupplierCategory]=useState("");
  const [supplierReference,setSupplierReference]=useState("");
  const [supplierTerms,setSupplierTerms]=useState("");
  const [supplierLeadTime,setSupplierLeadTime]=useState("");
  const [supplierMoq,setSupplierMoq]=useState("");
  const [supplierIncoterms,setSupplierIncoterms]=useState("");
  const [supplierIncotermsLocation,setSupplierIncotermsLocation]=useState("");
  const [supplierCertifications,setSupplierCertifications]=useState("");
  const [supplierStatus,setSupplierStatus]=useState("active");
  const [docFile,setDocFile]=useState<File|null>(null);
  const [pendingDelete,setPendingDelete]=useState<{type:"person"|"address"|"tax"|"bank"|"document";id:string}|null>(null);\n  const [orgScopeCode,setOrgScopeCode]=useState("");\n  const [orgFields,setOrgFields]=useState<Record<string,string>>({});

  async function checkSession() {
    try { const s=await contactsApi.session(); setAuthenticated(s.authenticated); }
    catch { setAuthenticated(false); }
  }
  useEffect(()=>{void checkSession();},[]);
  async function login() {
    setLoginError("");setLoading(true);
    try { await contactsApi.login(loginPassword);setAuthenticated(true);setLoginPassword(""); }
    catch(e){setLoginError(e instanceof Error?e.message:"Sign-in failed.");}
    finally{setLoading(false);}
  }
  async function logout() { await contactsApi.logout();setAuthenticated(false);setDetail(null);setItems([]); }
  useEffect(()=>{onRegisterLogout(authenticated?()=>{void logout();}:null);},[authenticated,onRegisterLogout]);

  async function loadPartners() {
    if(!authenticated)return;
    setLoading(true);setError("");
    try {const result=await contactsApi.list({q:query,role,status,limit:100});setItems(result.items);}
    catch(e){setError(e instanceof Error?e.message:"Unable to load business partners.");}
    finally{setLoading(false);}
  }
  useEffect(()=>{if(authenticated)void loadPartners();},[authenticated,query,role,status]);

  function toggleRole(value:string,checked:boolean) {setRoles(current=>checked?[...new Set([...current,value])]:current.filter(r=>r!==value));}
  function resetForm() {
    setPartnerType("company");setLegalName("");setTradingName("");setDisplayName("");setRoles(["customer"]);
    setCountry("");setRegistrationNumber("");setIndustry("");setWebsite("");setCurrency("USD");setLanguage("zh-CN");setSearchKeywords("");setBusinessStatus("active");setDunsNumber("");setLei("");setFormTab("basic");
    setEmail("");setPhone("");setNotes("");
  }
  function populateForm(item:BusinessPartnerListItem) {
    setPartnerType(item.partnerType);setLegalName(item.legalName);setTradingName(item.tradingName||"");
    setDisplayName(item.displayName);setRoles(item.roles);setCountry(item.countryOfRegistration||"");setSearchKeywords(item.searchKeywords||"");setBusinessStatus(item.businessStatus||"active");setDunsNumber(item.dunsNumber||"");setLei(item.lei||"");
    setRegistrationNumber(item.registrationNumber||"");setIndustry(item.industry||"");setWebsite(item.website||"");
    setCurrency(item.defaultCurrency||"USD");setLanguage(item.preferredLanguage||"en");
    setEmail(item.email||"");setPhone(item.phone||"");setNotes(item.notes||"");
  }
  function formPayload():BusinessPartnerInput {
    return {partnerType:partnerType as "company"|"individual",legalName,tradingName,displayName,searchKeywords,businessStatus:businessStatus as "active"|"inactive"|"blocked",roles:roles as BusinessPartnerInput["roles"],countryOfRegistration:country,registrationNumber,dunsNumber,lei,industry,website,defaultCurrency:currency,preferredLanguage:language,email,phone,notes};
  }
  function populateProfiles(d:BusinessPartnerDetail) {
    const cp=d.customerProfile||{};const sp=d.supplierProfile||{};
    setCustomerCategory(String(cp.customer_category||""));setCustomerSegment(String(cp.customer_segment||""));setSalesChannel(String(cp.sales_channel||"direct"));setCustomerTerms(String(cp.payment_terms||""));setCustomerIncoterms(String(cp.incoterms_code||""));setCustomerIncotermsLocation(String(cp.incoterms_location||""));
    setSupplierCategory(String(sp.supplier_category||""));setSupplierReference(String(sp.supplier_reference||""));setSupplierTerms(String(sp.payment_terms||""));setSupplierLeadTime(String(sp.lead_time_days||""));setSupplierMoq(String(sp.minimum_order_quantity||""));setSupplierIncoterms(String(sp.incoterms_code||""));setSupplierIncotermsLocation(String(sp.incoterms_location||""));setSupplierCertifications(Array.isArray(sp.quality_certifications)?sp.quality_certifications.join(", "):"");setSupplierStatus(String(sp.supplier_status||"active"));setCustomerRegion(String(cp.market_region||""));setCustomerCreditLimit(cp.credit_limit_minor?String(Number(cp.credit_limit_minor)/100):"");setCustomerShipping(String(cp.preferred_shipping_method||""));setCustomerSince(String(cp.customer_since||""));setCustomerLeadSource(String(cp.lead_source||""));
  }
  async function openPartner(item:BusinessPartnerListItem) {
    setLoading(true);setError("");
    try {const d=await contactsApi.get(item.id);setDetail(d);populateProfiles(d);setDetailTab("overview");setView("detail");setEditing(false);}
    catch(e){setError(e instanceof Error?e.message:"Unable to load business partner.");}
    finally{setLoading(false);}
  }
  async function savePartner() {
    setLoading(true);setError("");
    try {
      if(view==="create") {
        const created=await contactsApi.create(formPayload());
        const d=await contactsApi.get(created.id);setDetail(d);populateProfiles(d);
      } else if(detail) {
        await contactsApi.update(detail.item.id,formPayload());
        const d=await contactsApi.get(detail.item.id);setDetail(d);populateProfiles(d);
        setEditing(false);
      }
      setView("detail");setDetailTab("overview");await loadPartners();
    } catch(e){setError(e instanceof Error?e.message:"Unable to save business partner.");}
    finally{setLoading(false);}
  }
  async function refreshDetail() {if(detail){const d=await contactsApi.get(detail.item.id);setDetail(d);populateProfiles(d);}}
  async function addPerson() {
    if(!detail)return;setLoading(true);setError("");
    try {
      const personInput={firstName:personFirst,middleName:personMiddle,lastName:personLast,salutation:personSalutation,jobTitle:personTitle,department:personDepartment,responsibility:personResponsibility,preferredLanguage:personLanguage,preferredContactMethod:personMethod,isPrimary:personPrimary,status:personStatus as "active"|"inactive",notes:personNotes,email:personEmail,phone:personPhone};
      if(editingPersonId)await contactsApi.updatePerson(editingPersonId,personInput);
      else await contactsApi.addPerson(detail.item.id,personInput);
      setEditingPersonId(null);setPersonFirst("");setPersonMiddle("");setPersonSalutation("");setPersonLast("");setPersonTitle("");setPersonDepartment("");setPersonResponsibility("");setPersonLanguage("zh-CN");setPersonMethod("email");setPersonPrimary(false);setPersonStatus("active");setPersonNotes("");setPersonEmail("");setPersonPhone("");await refreshDetail();
    } catch(e){setError(e instanceof Error?e.message:"Unable to add contact.");}
    finally{setLoading(false);}
  }
  async function addAddress() {
    if(!detail)return;setLoading(true);setError("");
    try {
      await contactsApi.addAddress(detail.item.id,{addressName,purposes:[addressPurpose],countryCode:addressCountry,city:addressCity,streetAddress:addressStreet,postalCode:addressPostal});
      setAddressName("");setAddressCity("");setAddressStreet("");setAddressPostal("");await refreshDetail();
    } catch(e){setError(e instanceof Error?e.message:"Unable to add address.");}
    finally{setLoading(false);}
  }
  async function addTax() {
    if(!detail)return;setLoading(true);setError("");
    try {await contactsApi.addTaxId(detail.item.id,{type:taxType,countryCode:taxCountry,identifier:taxIdentifier});setTaxIdentifier("");await refreshDetail();}
    catch(e){setError(e instanceof Error?e.message:"Unable to add tax ID.");}
    finally{setLoading(false);}
  }

  async function saveOrgScope(scopeType:"company_code"|"sales_area"|"purchasing_org") {
    if(!detail||!orgScopeCode.trim())return;
    setLoading(true);setError("");
    try { await contactsApi.saveOrgData(detail.item.id,{scopeType,scopeKey:orgScopeCode.trim().toUpperCase(),data:orgFields}); await refreshDetail(); }
    catch(e){setError(e instanceof Error?e.message:"组织数据保存失败。");}
    finally{setLoading(false);}
  }
  async function saveProfiles() {
    if(!detail)return;setLoading(true);setError("");
    try {
      if(detail.item.roles.includes("customer"))await contactsApi.saveCustomerProfile(detail.item.id,{customerCategory,customerSegment,marketRegion:customerRegion,salesChannel,paymentTerms:customerTerms,creditLimitMinor:customerCreditLimit?Math.round(Number(customerCreditLimit)*100):null,incotermsCode:customerIncoterms,incotermsLocation:customerIncotermsLocation,preferredShippingMethod:customerShipping,customerSince,leadSource:customerLeadSource});
      if(detail.item.roles.includes("supplier"))await contactsApi.saveSupplierProfile(detail.item.id,{supplierCategory,supplierReference,paymentTerms:supplierTerms,incotermsCode:supplierIncoterms,incotermsLocation:supplierIncotermsLocation,leadTimeDays:supplierLeadTime?Number(supplierLeadTime):null,minimumOrderQuantity:supplierMoq,qualityCertifications:supplierCertifications.split(",").map(v=>v.trim()).filter(Boolean),status:supplierStatus});
      await refreshDetail();
    } catch(e) {setError(e instanceof Error?e.message:"Unable to save business profiles.");}
    finally {setLoading(false);}
  }
  async function confirmDelete() {
    if(!detail||!pendingDelete)return;
    setLoading(true);setError("");
    try {
      const {type,id}=pendingDelete;
      if(type==="person")await contactsApi.deletePerson(id);
      if(type==="address")await contactsApi.deleteAddress(id);
      if(type==="tax")await contactsApi.deleteTaxId(id);
      if(type==="bank")await contactsApi.deleteBankAccount(id);
      if(type==="document")await contactsApi.deleteDocument(detail.item.id,id);
      setPendingDelete(null);await refreshDetail();
    } catch(e) {setError(e instanceof Error?e.message:"Unable to delete record.");}
    finally {setLoading(false);}
  }
  function deleteAction(type:"person"|"address"|"tax"|"bank"|"document",id:string) {
    if(pendingDelete?.type===type&&pendingDelete.id===id)void confirmDelete();
    else setPendingDelete({type,id});
  }
  async function uploadDocument() {
    if(!detail||!docFile)return;setLoading(true);setError("");
    try {await contactsApi.uploadDocument(detail.item.id,docFile);setDocFile(null);await refreshDetail();}
    catch(e){setError(e instanceof Error?e.message:"Unable to upload document.");}
    finally{setLoading(false);}
  }
  async function addBank() {
    if(!detail)return;
    setLoading(true);setError("");
    try {
      await contactsApi.addBankAccount(detail.item.id,{bankName,bankCountry,accountHolder:bankHolder,accountNumber:bankNumber,iban:bankIban,swiftBic:bankSwift,currencyCode:bankCurrency});
      setBankNumber("");setBankIban("");await refreshDetail();
    } catch(e) { setError(e instanceof Error?e.message:"Unable to add bank account."); }
    finally { setLoading(false); }
  }


  if(authenticated===null)return <VStack gap={2}><Text>正在验证安全会话…</Text></VStack>;
  if(!authenticated)return (
    <VStack gap={3}>
      <Heading level={1}>登录 THEOI</Heading>
      <Text>此工作区为私有系统，请输入访问密码。</Text>
      <TextInput label="访问密码" type="password" value={loginPassword} onChange={setLoginPassword} onEnter={()=>void login()} />
      {loginError?<Text>{loginError}</Text>:null}
      <Button label={loading?"正在登录…":"登录"} onClick={()=>void login()} isDisabled={loading||!loginPassword} />
    </VStack>
  );

  const form=(
    <VStack gap={4}>
      <TabList value={formTab} onChange={setFormTab} overflow="auto">
        <Tab value="basic" label="基本资料"/><Tab value="registration" label="注册与识别"/><Tab value="communication" label="主要联系方式"/><Tab value="notes" label="备注"/>
      </TabList>
      {formTab==="basic"?<VStack gap={3}>
        <Heading level={2}>主体基本资料</Heading>
        <HStack wrap="wrap" gap={3}><Selector label="主体类型" options={[{value:"company",label:"企业"},{value:"individual",label:"个人"}]} value={partnerType} onChange={setPartnerType}/><MultiSelector label="业务角色（可多选）" options={[{value:"customer",label:"客户"},{value:"supplier",label:"供应商"},{value:"agent",label:"代理商"},{value:"distributor",label:"经销商"},{value:"other",label:"其他"}]} value={roles} onChange={setRoles} hasSearch triggerDisplay="badges" maxBadges={4}/></HStack>
        <HStack wrap="wrap" gap={3}><TextInput label="法定名称" value={legalName} onChange={setLegalName} isRequired/><TextInput label="贸易名称" value={tradingName} onChange={setTradingName}/></HStack>
        <TextInput label="显示名称" value={displayName} onChange={setDisplayName}/>
        <TextInput label="搜索关键词" value={searchKeywords} onChange={setSearchKeywords} placeholder="多个关键词用逗号分隔"/>
        <HStack wrap="wrap" gap={3}><Selector label="主体状态" options={[{value:"active",label:"启用"},{value:"inactive",label:"停用"},{value:"blocked",label:"冻结"}]} value={businessStatus} onChange={setBusinessStatus}/><Selector label="默认币种" options={currencyOptions} value={currency} onChange={setCurrency}/><Selector label="首选语言" options={languageOptions} value={language} onChange={setLanguage}/></HStack>
        <HStack wrap="wrap" gap={3}><TextInput label="所属行业" value={industry} onChange={setIndustry}/><TextInput label="官方网站" type="url" value={website} onChange={setWebsite} placeholder="https://"/></HStack>
      </VStack>:null}
      {formTab==="registration"?<VStack gap={3}>
        <Heading level={2}>注册与企业识别信息</Heading>
        <HStack wrap="wrap" gap={3}><Selector label="注册国家/地区" options={countryOptions} value={country} onChange={setCountry} placeholder="请选择国家或地区"/><TextInput label="注册编号" value={registrationNumber} onChange={setRegistrationNumber}/></HStack>
        <HStack wrap="wrap" gap={3}><TextInput label="DUNS 编码" value={dunsNumber} onChange={setDunsNumber}/><TextInput label="LEI 编码" value={lei} onChange={setLei}/></HStack>
        <Text>税号、VAT 及其他税务登记可在创建主体后进入基本资料页签维护，支持多条记录。</Text>
      </VStack>:null}
      {formTab==="communication"?<VStack gap={3}>
        <Heading level={2}>主体主要联系方式</Heading>
        <HStack wrap="wrap" gap={3}><TextInput label="主要邮箱" type="email" value={email} onChange={setEmail}/><TextInput label="主要电话" type="tel" value={phone} onChange={setPhone}/></HStack>
        <Text>创建主体后，可在联系人页签添加多位联系人并分别维护联系方式。</Text>
      </VStack>:null}
      {formTab==="notes"?<VStack gap={3}><Heading level={2}>内部备注</Heading><TextInput label="内部备注" value={notes} onChange={setNotes}/></VStack>:null}
      <HStack wrap="wrap" gap={2}><Button label={loading?"保存中…":view==="create"?"创建主体":"保存修改"} onClick={()=>void savePartner()} isDisabled={loading||!legalName.trim()||roles.length===0}/><Button label="取消" variant="secondary" onClick={()=>{setView(view==="create"?"list":"detail");setEditing(false);}}/></HStack>
    </VStack>
  );

  if(view==="create"||editing)return <VStack gap={4}>
    <HStack wrap="wrap" align="center" justify="between"><Heading level={1}>{view==="create"?"新建往来单位":"编辑往来单位"}</Heading><Button label="返回" variant="secondary" onClick={()=>{setView(view==="create"?"list":"detail");setEditing(false);}} /></HStack>
    {error?<Text>{error}</Text>:null}{form}
  </VStack>;

  if(view==="detail"&&detail) {
    const p=detail.item;
    return <VStack gap={4}>
      <HStack wrap="wrap" align="center" justify="between">
        <VStack gap={1}>
          <Heading level={1}>{p.displayName}</Heading>
          <HStack wrap="wrap" align="center" gap={2}>
            <Text>{p.partnerCode}</Text><Badge label={p.partnerType==="company"?"企业":"个人"} />
            <Badge label={p.businessStatus==="active"?"启用":p.businessStatus==="inactive"?"停用":"已冻结"} />{p.roles.map(r=><Badge key={r} label={roleOptions.find(o=>o.value===r)?.label||r} />)}
          </HStack>
        </VStack>
        <HStack wrap="wrap" gap={2}><Button label="编辑" onClick={()=>{populateForm(p);setEditing(true);}} /><Button label="返回往来单位列表" variant="secondary" onClick={()=>setView("list")} /></HStack>
      </HStack>
      <TabList value={detailTab} onChange={v=>setDetailTab(v as DetailTab)} overflow="auto">
        {detailTabs.map(t=><Tab key={t.value} value={t.value}><HStack gap={1} align="center"><Icon icon={({overview:"layout-dashboard",general:"building-2",contacts:"users",addresses:"map-pin",business:"briefcase-business",company:"landmark",sales:"chart-no-axes-combined",purchasing:"shopping-cart",financial:"wallet",documents:"folder",notes:"notebook-pen"} as Record<string,string>)[t.value]}/><Text>{t.label}</Text></HStack></Tab>)}
      </TabList>
      {detailTab==="overview"?<VStack gap={3}>
        <Heading level={2}>往来单位概览</Heading>
        <HStack wrap="wrap" gap={5}><Field label="法定名称" value={p.legalName}/><Field label="国家/地区" value={p.countryOfRegistration}/><Field label="默认币种" value={p.defaultCurrency}/></HStack>
        <HStack wrap="wrap" gap={5}><Field label="邮箱" value={p.email}/><Field label="电话" value={p.phone}/><Field label="官方网站" value={p.website}/></HStack>
        <HStack wrap="wrap" gap={5}><Field label="所属行业" value={p.industry}/><Field label="注册编号" value={p.registrationNumber}/><Field label="首选语言" value={p.preferredLanguage}/></HStack>
      </VStack>:null}
      {detailTab==="general"?<VStack gap={3}>
        <Heading level={2}>基本资料</Heading>
        <HStack wrap="wrap" gap={5}><Field label="法定名称" value={p.legalName}/><Field label="贸易名称" value={p.tradingName}/><Field label="显示名称" value={p.displayName}/></HStack>
        <HStack wrap="wrap" gap={5}><Field label="注册国家/地区" value={p.countryOfRegistration}/><Field label="注册编号" value={p.registrationNumber}/><Field label="DUNS 编码" value={p.dunsNumber}/></HStack>
        <HStack wrap="wrap" gap={5}><Field label="LEI 编码" value={p.lei}/><Field label="所属行业" value={p.industry}/><Field label="官方网站" value={p.website}/></HStack>
        <HStack wrap="wrap" gap={5}><Field label="币种" value={p.defaultCurrency}/><Field label="语言" value={p.preferredLanguage}/><Field label="状态" value={p.businessStatus}/></HStack>
        <Heading level={2}>税务登记</Heading>
        <Table data={detail.taxIds} idKey="id" columns={[
          {key:"tax_id_type",header:"类型"},{key:"country_code",header:"国家/地区"},{key:"identifier",header:"识别号码"},{key:"is_primary",header:"主要",renderCell:r=>r.is_primary?"Yes":"No"},{key:"id",header:"Actions",renderCell:r=><Button label={pendingDelete?.type==="tax"&&pendingDelete.id===String(r.id)?"确认删除":"删除"} variant="secondary" onClick={()=>deleteAction("tax",String(r.id))}/>}
        ]}/>
        <HStack wrap="wrap" gap={2}><Selector label="税务编号类型" options={[{value:"tax",label:"Tax ID"},{value:"vat",label:"VAT"},{value:"registration",label:"Registration"},{value:"other",label:"Other"}]} value={taxType} onChange={v=>setTaxType(v||"tax")}/><Selector label="国家/地区" options={countryOptions} value={taxCountry} onChange={setTaxCountry}/><TextInput label="识别号码" value={taxIdentifier} onChange={setTaxIdentifier}/><Button label="添加税务编号" onClick={()=>void addTax()} isDisabled={!taxIdentifier.trim()}/></HStack>
      </VStack>:null}
      {detailTab==="contacts"?<VStack gap={3}>
        <Heading level={2}>联系人及联系方式</Heading>
        <Table data={detail.people} idKey="id" columns={[
          {key:"first_name",header:"名"},{key:"last_name",header:"姓"},{key:"job_title",header:"职位"},{key:"department",header:"部门"},{key:"responsibility",header:"职责"},{key:"email",header:"邮箱"},{key:"phone",header:"电话"},{key:"contact_status",header:"状态"},{key:"id",header:"Actions",renderCell:r=><HStack wrap="wrap" gap={1}><Button label="编辑" variant="secondary" onClick={()=>{setEditingPersonId(String(r.id));setPersonFirst(String(r.first_name||""));setPersonMiddle(String(r.middle_name||""));setPersonSalutation(String(r.salutation||""));setPersonLast(String(r.last_name||""));setPersonTitle(String(r.job_title||""));setPersonDepartment(String(r.department||""));setPersonResponsibility(String(r.responsibility||""));setPersonLanguage(String(r.preferred_language||"zh-CN"));setPersonMethod(String(r.preferred_contact_method||"email"));setPersonPrimary(Boolean(r.is_primary));setPersonStatus(String(r.contact_status||"active"));setPersonNotes(String(r.notes||""));setPersonEmail(String(r.email||""));setPersonPhone(String(r.phone||""));}}/><Button label={pendingDelete?.type==="person"&&pendingDelete.id===String(r.id)?"确认删除":"删除"} variant="secondary" onClick={()=>deleteAction("person",String(r.id))}/></HStack>}
        ]}/>
        <Heading level={2}>{editingPersonId?"Edit contact person":"Add contact person"}</Heading>
        <HStack wrap="wrap" gap={2}><TextInput label="称谓" value={personSalutation} onChange={setPersonSalutation}/><TextInput label="名" value={personFirst} onChange={setPersonFirst}/><TextInput label="中间名" value={personMiddle} onChange={setPersonMiddle}/><TextInput label="姓" value={personLast} onChange={setPersonLast}/></HStack>
        <HStack wrap="wrap" gap={2}><TextInput label="职位" value={personTitle} onChange={setPersonTitle}/><TextInput label="部门" value={personDepartment} onChange={setPersonDepartment}/><TextInput label="职责" value={personResponsibility} onChange={setPersonResponsibility}/></HStack>
        <HStack wrap="wrap" gap={2}><TextInput label="邮箱" type="email" value={personEmail} onChange={setPersonEmail}/><TextInput label="电话" type="tel" value={personPhone} onChange={setPersonPhone}/></HStack>
        <HStack wrap="wrap" gap={2}><Selector label="首选语言" options={languageOptions} value={personLanguage} onChange={setPersonLanguage}/><Selector label="首选联系方式" options={[{value:"email",label:"邮箱"},{value:"phone",label:"电话"},{value:"whatsapp",label:"WhatsApp"}]} value={personMethod} onChange={setPersonMethod}/><Selector label="联系人状态" options={[{value:"active",label:"启用"},{value:"inactive",label:"停用"}]} value={personStatus} onChange={setPersonStatus}/></HStack>
        <HStack wrap="wrap" gap={2}><Selector label="主要联系人" options={[{value:"false",label:"否"},{value:"true",label:"是"}]} value={personPrimary?"true":"false"} onChange={v=>setPersonPrimary(v==="true")}/><TextInput label="备注" value={personNotes} onChange={setPersonNotes}/><Button label={editingPersonId?"保存联系人":"添加联系人"} onClick={()=>void addPerson()} isDisabled={!personFirst.trim()||!personLast.trim()}/></HStack>
      </VStack>:null}
      {detailTab==="addresses"?<VStack gap={3}>
        <Heading level={2}>地址信息</Heading>
        <Table data={detail.addresses} idKey="id" columns={[
          {key:"address_name",header:"地址名称"},{key:"purposes",header:"用途"},{key:"street_address",header:"街道"},{key:"city",header:"City"},{key:"country_code",header:"国家/地区"},{key:"postal_code",header:"邮政编码"},{key:"id",header:"Actions",renderCell:r=><Button label={pendingDelete?.type==="address"&&pendingDelete.id===String(r.id)?"确认删除":"删除"} variant="secondary" onClick={()=>deleteAction("address",String(r.id))}/>}
        ]}/>
        <Heading level={2}>添加地址</Heading>
        <HStack wrap="wrap" gap={2}><TextInput label="地址名称" value={addressName} onChange={setAddressName}/><Selector label="地址用途" options={[{value:"registered",label:"Registered"},{value:"office",label:"Office"},{value:"billing",label:"Billing"},{value:"shipping",label:"Shipping"},{value:"warehouse",label:"Warehouse"},{value:"other",label:"Other"}]} value={addressPurpose} onChange={v=>setAddressPurpose(v||"office")}/></HStack>
        <HStack wrap="wrap" gap={2}><TextInput label="街道地址" value={addressStreet} onChange={setAddressStreet}/><TextInput label="城市" value={addressCity} onChange={setAddressCity}/></HStack>
        <HStack wrap="wrap" gap={2}><Selector label="国家/地区" options={countryOptions} value={addressCountry} onChange={setAddressCountry} placeholder="请选择国家/地区"/><TextInput label="邮政编码" value={addressPostal} onChange={setAddressPostal}/><Button label="添加地址" onClick={()=>void addAddress()} isDisabled={!addressCountry.trim()||!addressStreet.trim()}/></HStack>
      </VStack>:null}
      {detailTab==="business"?<VStack gap={3}>
        <Heading level={2}>业务关系</Heading>
        {p.roles.includes("customer")?<VStack gap={2}><Heading level={3}>客户资料</Heading>
          <HStack wrap="wrap" gap={2}><TextInput label="客户类别" value={customerCategory} onChange={setCustomerCategory}/><TextInput label="客户细分" value={customerSegment} onChange={setCustomerSegment}/><TextInput label="市场区域" value={customerRegion} onChange={setCustomerRegion}/></HStack>
          <HStack wrap="wrap" gap={2}><Selector label="销售渠道" options={[{value:"direct",label:"直销"},{value:"distributor",label:"经销商"},{value:"online",label:"线上"},{value:"other",label:"其他"}]} value={salesChannel} onChange={v=>setSalesChannel(v||"direct")}/><TextInput label="付款条件" value={customerTerms} onChange={setCustomerTerms}/><TextInput label="信用额度" value={customerCreditLimit} onChange={setCustomerCreditLimit}/></HStack>
          <HStack wrap="wrap" gap={2}><TextInput label="贸易术语" value={customerIncoterms} onChange={setCustomerIncoterms}/><TextInput label="贸易术语地点" value={customerIncotermsLocation} onChange={setCustomerIncotermsLocation}/><TextInput label="首选运输方式" value={customerShipping} onChange={setCustomerShipping}/></HStack>
          <HStack wrap="wrap" gap={2}><TextInput label="客户建立日期" value={customerSince} onChange={setCustomerSince} placeholder="YYYY-MM-DD"/><TextInput label="线索来源" value={customerLeadSource} onChange={setCustomerLeadSource}/></HStack>
        </VStack>:null}
        {p.roles.includes("supplier")?<VStack gap={2}><Heading level={3}>供应商资料</Heading>
          <HStack wrap="wrap" gap={2}><TextInput label="供应商类别" value={supplierCategory} onChange={setSupplierCategory}/><TextInput label="供应商参考编号" value={supplierReference} onChange={setSupplierReference}/><Selector label="供应商状态" options={[{value:"active",label:"启用"},{value:"inactive",label:"停用"},{value:"blocked",label:"冻结"}]} value={supplierStatus} onChange={setSupplierStatus}/></HStack>
          <HStack wrap="wrap" gap={2}><TextInput label="付款条件" value={supplierTerms} onChange={setSupplierTerms}/><TextInput label="交货周期（天）" value={supplierLeadTime} onChange={setSupplierLeadTime}/><TextInput label="最小起订量" value={supplierMoq} onChange={setSupplierMoq}/></HStack>
          <HStack wrap="wrap" gap={2}><TextInput label="贸易术语" value={supplierIncoterms} onChange={setSupplierIncoterms}/><TextInput label="贸易术语地点" value={supplierIncotermsLocation} onChange={setSupplierIncotermsLocation}/><TextInput label="质量认证（逗号分隔）" value={supplierCertifications} onChange={setSupplierCertifications}/></HStack>
        </VStack>:null}
        <Button label={loading?"Saving…":"Save business profiles"} onClick={()=>void saveProfiles()} isDisabled={loading}/>
        <Text>交易级条款由销售和采购模块维护；往来单位模块仅保存默认主数据。</Text>
      </VStack>:null}
      {detailTab==="company"||detailTab==="sales"||detailTab==="purchasing"?<VStack gap={3}>
        <Heading level={2}>{detailTab==="company"?"公司代码数据":detailTab==="sales"?"销售范围数据":"采购组织数据"}</Heading>
        <Text>同一业务伙伴可维护多个组织单位视图。请先填写组织单位编码，再维护对应控制字段。</Text>
        <TextInput label={detailTab==="company"?"公司代码":detailTab==="sales"?"销售范围编码（销售组织/分销渠道/产品组）":"采购组织编码"} value={orgScopeCode} onChange={setOrgScopeCode}/>
        {((detailTab==="company"?[{key:"reconciliationAccount",label:"统驭科目"},{key:"paymentTerms",label:"付款条件"},{key:"paymentMethods",label:"付款方式"},{key:"dunningProcedure",label:"催款程序"},{key:"accountingClerk",label:"会计员"},{key:"withholdingTaxType",label:"预扣税类型"}]:detailTab==="sales"?[{key:"salesOrganization",label:"销售组织"},{key:"distributionChannel",label:"分销渠道"},{key:"division",label:"产品组"},{key:"salesDistrict",label:"销售区域"},{key:"currency",label:"销售币种"},{key:"priceGroup",label:"价格组"},{key:"shippingConditions",label:"装运条件"},{key:"deliveryPriority",label:"交货优先级"},{key:"deliveringPlant",label:"交货工厂"},{key:"salesOffice",label:"销售办公室"},{key:"salesGroup",label:"销售组"},{key:"orderBlock",label:"订单冻结原因"},{key:"deliveryBlock",label:"交货冻结原因"}]:[{key:"purchasingOrganization",label:"采购组织"},{key:"purchasingGroup",label:"采购组"},{key:"orderCurrency",label:"采购订单币种"},{key:"paymentTerms",label:"付款条件"},{key:"plannedDeliveryDays",label:"计划交货周期（天）"},{key:"minimumOrderValue",label:"最低订单金额"},{key:"grBasedInvoiceVerification",label:"基于收货的发票校验（true/false）"},{key:"partnerFunctions",label:"伙伴职能"}]).map(field=><TextInput key={field.key} label={field.label} value={orgFields[field.key]||""} onChange={v=>setOrgFields(old=>({...old,[field.key]:v}))}/>))}
        <Button label="保存组织数据" onClick={()=>void saveOrgScope(detailTab==="company"?"company_code":detailTab==="sales"?"sales_area":"purchasing_org")} isDisabled={!orgScopeCode.trim()||loading}/>
        <Heading level={3}>已维护组织视图</Heading>
        <Table data={detail.orgData.filter(r=>String(r.scope_type)===(detailTab==="company"?"company_code":detailTab==="sales"?"sales_area":"purchasing_org"))} idKey="id" columns={[{key:"scope_key",header:"组织单位编码"},{key:"data",header:"已维护字段",renderCell:r=>Object.keys((r.data as Record<string,unknown>)||{}).join("、")||"—"},{key:"updated_at",header:"最后更新"}]}/>
      </VStack>:null}
      {detailTab==="financial"?<VStack gap={3}>
        <Heading level={2}>财务信息</Heading>
        <HStack wrap="wrap" gap={5}><Field label="默认币种" value={p.defaultCurrency}/><Field label="客户付款条件" value={detail.customerProfile?.payment_terms}/><Field label="供应商付款条件" value={detail.supplierProfile?.payment_terms}/></HStack>
        <Heading level={2}>银行账户</Heading>
        <Table data={detail.bankAccounts} idKey="id" columns={[
          {key:"bank_name",header:"银行"},{key:"bank_country",header:"国家/地区"},{key:"account_holder",header:"账户持有人"},
          {key:"account_number_last4",header:"账号尾号",renderCell:r=>r.account_number_last4?`•••• ${r.account_number_last4}`:"—"},
          {key:"iban_last4",header:"IBAN 尾号",renderCell:r=>r.iban_last4?`•••• ${r.iban_last4}`:"—"},
          {key:"swift_bic",header:"SWIFT/BIC"},{key:"currency_code",header:"币种"},{key:"id",header:"Actions",renderCell:r=><Button label={pendingDelete?.type==="bank"&&pendingDelete.id===String(r.id)?"确认删除":"删除"} variant="secondary" onClick={()=>deleteAction("bank",String(r.id))}/>}
        ]}/>
        <Heading level={3}>添加银行账户</Heading>
        <Text>银行账号及 IBAN 加密后存储，系统仅返回脱敏尾号。</Text>
        <HStack wrap="wrap" gap={2}><TextInput label="银行名称" value={bankName} onChange={setBankName}/><Selector label="银行所在国家/地区" options={countryOptions} value={bankCountry} onChange={setBankCountry}/><TextInput label="账户持有人" value={bankHolder} onChange={setBankHolder}/></HStack>
        <HStack wrap="wrap" gap={2}><TextInput label="银行账号" type="password" value={bankNumber} onChange={setBankNumber}/><TextInput label="IBAN" type="password" value={bankIban} onChange={setBankIban}/></HStack>
        <HStack wrap="wrap" gap={2}><TextInput label="SWIFT/BIC" value={bankSwift} onChange={setBankSwift}/><TextInput label="账户币种" value={bankCurrency} onChange={v=>setBankCurrency(v.toUpperCase())}/><Button label="添加银行账户" onClick={()=>void addBank()} isDisabled={!bankName.trim()||!bankCountry.trim()||!bankHolder.trim()||(!bankNumber.trim()&&!bankIban.trim())}/></HStack>
      </VStack>:null}
      {detailTab==="documents"?<VStack gap={2}><Heading level={2}>文件</Heading><Table data={detail.documents} idKey="id" columns={[{key:"file_name",header:"File name",renderCell:doc=><a href={`/api/contacts/${p.id}/documents/${String(doc.id)}`}>{String(doc.file_name)}</a>},{key:"category",header:"Category"},{key:"content_type",header:"File type"},{key:"file_size",header:"Size (bytes)"},{key:"uploaded_at",header:"Uploaded"},{key:"id",header:"Actions",renderCell:r=><Button label={pendingDelete?.type==="document"&&pendingDelete.id===String(r.id)?"确认删除":"删除"} variant="secondary" onClick={()=>deleteAction("document",String(r.id))}/>}]}/>{detail.documents.length===0?<Text>该往来单位尚未关联文件。</Text>:null}<FileInput label="上传文件" value={docFile} onChange={file=>setDocFile(file instanceof File?file:null)} mode="dropzone" maxSize={10485760} accept=".pdf,.png,.jpg,.jpeg,.doc,.docx,.xls,.xlsx"/><Button label={loading?"正在上传…":"上传文件"} onClick={()=>void uploadDocument()} isDisabled={!docFile||loading}/><Text>文件最大 10 MB。</Text></VStack>:null}
      {detailTab==="notes"?<VStack gap={2}><Heading level={2}>内部备注</Heading><Text>{valueText(p.notes)}</Text><Button label="编辑备注及基本资料" onClick={()=>{populateForm(p);setEditing(true);}}/></VStack>:null}
      {pendingDelete?<Button label="取消待删除操作" variant="secondary" onClick={()=>setPendingDelete(null)}/>:null}
      {error?<Text>{error}</Text>:null}
    </VStack>;
  }
  return <VStack gap={4}>
    <HStack wrap="wrap" align="center" justify="between">
      <VStack gap={1}><Heading level={1}>往来单位</Heading><Text>管理客户、供应商及业务伙伴主数据。</Text></VStack>
      <HStack wrap="wrap" gap={2}><Button label="新建往来单位" onClick={()=>{resetForm();setView("create");setError("");}}/></HStack>
    </HStack>
    {error?<Text>{error}</Text>:null}
    <HStack wrap="wrap" gap={3} align="end">
      <TextInput label="搜索往来单位" value={query} onChange={setQuery} placeholder="名称、编号或注册号"/>
      <Selector label="业务角色" options={[{value:"",label:"全部角色"},...roleOptions]} value={role} onChange={v=>setRole(v||"")}/>
      <Selector label="状态" options={statusOptions} value={status} onChange={v=>setStatus(v||"")}/>
    </HStack>
    <HStack wrap="wrap" align="center" justify="between"><Heading level={2}>往来单位</Heading><Text>{loading?"加载中…":`${items.length} 条记录`}</Text></HStack>
    <Table data={items as unknown as Array<Record<string, unknown>>} idKey="id" hasHover columns={[
      {key:"displayName",header:"往来单位",renderCell:row=>{const item=row as unknown as BusinessPartnerListItem;return <Button label={item.displayName} variant="secondary" onClick={()=>void openPartner(item)}/>;}},
      {key:"partnerCode",header:"往来单位编号"},{key:"roles",header:"业务角色",renderCell:row=>(row as unknown as BusinessPartnerListItem).roles.join(", ")},
      {key:"countryOfRegistration",header:"国家/地区"},{key:"businessStatus",header:"状态",renderCell:row=><Badge label={(row as unknown as BusinessPartnerListItem).businessStatus}/>},
      {key:"email",header:"主要邮箱"}
    ]}/>
    {!loading&&items.length===0?<VStack gap={2}><Text>暂无往来单位记录。</Text><Button label="创建第一条往来单位记录" onClick={()=>{resetForm();setView("create");}}/></VStack>:null}
  </VStack>;
}
