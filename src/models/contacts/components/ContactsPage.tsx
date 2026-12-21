import { useEffect, useState } from "react";
import { Badge } from "@astryxdesign/core/Badge";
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
type DetailTab = "overview" | "general" | "contacts" | "addresses" | "business" | "financial" | "documents" | "notes";
const roleOptions = [
  {value:"customer",label:"Customer"},{value:"supplier",label:"Supplier"},
  {value:"agent",label:"Agent"},{value:"distributor",label:"Distributor"},{value:"other",label:"其他"}
];
const typeOptions = [{value:"company",label:"Company"},{value:"individual",label:"Individual"}];
const statusOptions = [{value:"",label:"全部状态"},{value:"active",label:"启用"},{value:"inactive",label:"停用"},{value:"blocked",label:"已冻结"}];
const countryOptions = [
{value:"CN",label:"中国"},{value:"US",label:"美国"},{value:"JP",label:"日本"},{value:"DE",label:"德国"},{value:"GB",label:"英国"},{value:"FR",label:"法国"},{value:"IT",label:"意大利"},{value:"ES",label:"西班牙"},{value:"NL",label:"荷兰"},{value:"BE",label:"比利时"},{value:"CH",label:"瑞士"},{value:"AT",label:"奥地利"},{value:"SE",label:"瑞典"},{value:"NO",label:"挪威"},{value:"DK",label:"丹麦"},{value:"FI",label:"芬兰"},{value:"PL",label:"波兰"},{value:"CZ",label:"捷克"},{value:"PT",label:"葡萄牙"},{value:"IE",label:"爱尔兰"},{value:"CA",label:"加拿大"},{value:"MX",label:"墨西哥"},{value:"BR",label:"巴西"},{value:"AU",label:"澳大利亚"},{value:"NZ",label:"新西兰"},{value:"SG",label:"新加坡"},{value:"HK",label:"中国香港"},{value:"TW",label:"中国台湾"},{value:"KR",label:"韩国"},{value:"IN",label:"印度"},{value:"TH",label:"泰国"},{value:"VN",label:"越南"},{value:"MY",label:"马来西亚"},{value:"ID",label:"印度尼西亚"},{value:"PH",label:"菲律宾"},{value:"AE",label:"阿联酋"},{value:"SA",label:"沙特阿拉伯"},{value:"TR",label:"土耳其"},{value:"ZA",label:"南非"}
];
const currencyOptions = ["USD","EUR","CNY","JPY","GBP","CHF","CAD","AUD","NZD","SGD","HKD","TWD","KRW","INR","THB","MYR","IDR","PHP","AED","SAR","TRY","ZAR"].map(value=>({value,label:value}));
const languageOptions = [{value:"zh-CN",label:"简体中文"},{value:"en",label:"英语"},{value:"ja",label:"日语"},{value:"de",label:"德语"},{value:"fr",label:"法语"},{value:"es",label:"西班牙语"},{value:"it",label:"意大利语"},{value:"ko",label:"韩语"},{value:"pt",label:"葡萄牙语"}];
const detailTabs: Array<{value:DetailTab;label:string}> = [
  {value:"overview",label:"概览"},{value:"general",label:"General"},{value:"contacts",label:"联系人"},
  {value:"addresses",label:"地址信息"},{value:"business",label:"Business"},{value:"financial",label:"Financial"},
  {value:"documents",label:"文件"},{value:"notes",label:"否tes"}
];
const valueText=(value:unknown)=>value===null||value===undefined||value===""?"—":String(value);
const Field=({label,value}:{label:string;value:unknown})=><VStack gap={1}><Text color="secondary">{label}</Text><Text>{valueText(value)}</Text></VStack>;

export default function 联系人Page() {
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
  const [industry,set所属行业]=useState("");
  const [website,set官方网站]=useState("");
  const [currency,set币种]=useState("USD");
  const [language,set语言]=useState("en");
  const [email,set邮箱]=useState("");
  const [phone,set电话]=useState("");
  const [notes,set否tes]=useState("");

  const [personFirst,setPersonFirst]=useState("");
  const [personMiddle,setPersonMiddle]=useState("");
  const [personSalutation,setPersonSalutation]=useState("");
  const [person职责,setPerson职责]=useState("");
  const [person语言,setPerson语言]=useState("zh-CN");
  const [personMethod,setPersonMethod]=useState("email");
  const [person主要,setPerson主要]=useState(false);
  const [personStatus,setPersonStatus]=useState("active");
  const [person否tes,setPerson否tes]=useState("");
  const [personLast,setPersonLast]=useState("");
  const [personTitle,setPersonTitle]=useState("");
  const [person部门,setPerson部门]=useState("");
  const [person邮箱,setPerson邮箱]=useState("");
  const [person电话,setPerson电话]=useState("");
  const [editingPersonId,setEditingPersonId]=useState<string|null>(null);
  const [addressName,setAddressName]=useState("");
  const [address地址用途,setAddress地址用途]=useState("office");
  const [addressCountry,setAddressCountry]=useState("");
  const [addressCity,setAddressCity]=useState("");
  const [addressStreet,setAddressStreet]=useState("");
  const [addressPostal,setAddressPostal]=useState("");
  const [taxType,setTaxType]=useState("tax");
  const [taxCountry,setTaxCountry]=useState("");
  const [tax识别号码,setTax识别号码]=useState("");
  const [bankName,set银行名称Name]=useState("");
  const [bankCountry,set银行名称Country]=useState("");
  const [bankHolder,set银行名称Holder]=useState("");
  const [bankNumber,set银行名称Number]=useState("");
  const [bankIban,set银行名称Iban]=useState("");
  const [bankSwift,set银行名称Swift]=useState("");
  const [bank币种,set银行名称币种]=useState("USD");
  const [customerCategory,setCustomerCategory]=useState("");
  const [customerSegment,setCustomerSegment]=useState("");
  const [salesChannel,setSalesChannel]=useState("direct");
  const [customerTerms,setCustomerTerms]=useState("");
  const [customer贸易术语,setCustomer贸易术语]=useState("");
  const [customer贸易术语Location,setCustomer贸易术语Location]=useState("");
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
  const [supplier贸易术语,setSupplier贸易术语]=useState("");
  const [supplier贸易术语Location,setSupplier贸易术语Location]=useState("");
  const [supplierCertifications,setSupplierCertifications]=useState("");
  const [supplierStatus,setSupplierStatus]=useState("active");
  const [docFile,setDocFile]=useState<File|null>(null);
  const [pending删除,setPending删除]=useState<{type:"person"|"address"|"tax"|"bank"|"document";id:string}|null>(null);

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
    setCountry("");setRegistrationNumber("");set所属行业("");set官方网站("");set币种("USD");set语言("zh-CN");
    setSearchKeywords("");setBusinessStatus("active");setDunsNumber("");setLei("");setFormTab("basic");
    set邮箱("");set电话("");set否tes("");
  }
  function populateForm(item:BusinessPartnerListItem) {
    setPartnerType(item.partnerType);setLegalName(item.legalName);setTradingName(item.tradingName||"");
    setDisplayName(item.displayName);setRoles(item.roles);setCountry(item.countryOfRegistration||"");
    setSearchKeywords(item.searchKeywords||"");setBusinessStatus(item.businessStatus||"active");setDunsNumber(item.dunsNumber||"");setLei(item.lei||"");
    setRegistrationNumber(item.registrationNumber||"");set所属行业(item.industry||"");set官方网站(item.website||"");
    set币种(item.default币种||"USD");set语言(item.preferred语言||"en");
    set邮箱(item.email||"");set电话(item.phone||"");set否tes(item.notes||"");
  }
  function formPayload():BusinessPartnerInput {
    return {partnerType:partnerType as "company"|"individual",legalName,tradingName,displayName,searchKeywords,businessStatus:businessStatus as "active"|"inactive"|"blocked",roles:roles as BusinessPartnerInput["roles"],countryOfRegistration:country,registrationNumber,dunsNumber,lei,industry,website,default币种:currency,preferred语言:language,email,phone,notes};
  }
  function populateProfiles(d:BusinessPartnerDetail) {
    const cp=d.customerProfile||{};const sp=d.supplierProfile||{};
    setCustomerCategory(String(cp.customer_category||""));setCustomerSegment(String(cp.customer_segment||""));setSalesChannel(String(cp.sales_channel||"direct"));setCustomerTerms(String(cp.payment_terms||""));setCustomer贸易术语(String(cp.incoterms_code||""));setCustomer贸易术语Location(String(cp.incoterms_location||""));
    setSupplierCategory(String(sp.supplier_category||""));setSupplierReference(String(sp.supplier_reference||""));setSupplierTerms(String(sp.payment_terms||""));setSupplierLeadTime(String(sp.lead_time_days||""));setSupplierMoq(String(sp.minimum_order_quantity||""));setSupplier贸易术语(String(sp.incoterms_code||""));setSupplier贸易术语Location(String(sp.incoterms_location||""));setSupplierCertifications(Array.isArray(sp.quality_certifications)?sp.quality_certifications.join(", "):"");setSupplierStatus(String(sp.supplier_status||"active"));setCustomerRegion(String(cp.market_region||""));setCustomerCreditLimit(String(cp.credit_limit_minor||""));setCustomerShipping(String(cp.preferred_shipping_method||""));setCustomerSince(String(cp.customer_since||""));setCustomerLeadSource(String(cp.lead_source||""));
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
      const personInput={firstName:personFirst,middleName:personMiddle,lastName:personLast,salutation:personSalutation,jobTitle:personTitle,department:person部门,responsibility:person职责,preferred语言:person语言,preferredContactMethod:personMethod,is主要:person主要,status:personStatus as "active"|"inactive",notes:person否tes,email:person邮箱,phone:person电话};
      if(editingPersonId)await contactsApi.updatePerson(editingPersonId,personInput);
      else await contactsApi.addPerson(detail.item.id,personInput);
      setEditingPersonId(null);setPersonFirst("");setPersonMiddle("");setPersonLast("");setPersonSalutation("");setPersonTitle("");setPerson部门("");setPerson职责("");setPerson语言("zh-CN");setPersonMethod("email");setPerson主要(false);setPersonStatus("active");setPerson否tes("");setPerson邮箱("");setPerson电话("");await refreshDetail();
    } catch(e){setError(e instanceof Error?e.message:"Unable to add contact.");}
    finally{setLoading(false);}
  }
  async function addAddress() {
    if(!detail)return;setLoading(true);setError("");
    try {
      await contactsApi.addAddress(detail.item.id,{addressName,purposes:[address地址用途],countryCode:addressCountry,city:addressCity,streetAddress:addressStreet,postalCode:addressPostal});
      setAddressName("");setAddressCity("");setAddressStreet("");setAddressPostal("");await refreshDetail();
    } catch(e){setError(e instanceof Error?e.message:"Unable to add address.");}
    finally{setLoading(false);}
  }
  async function addTax() {
    if(!detail)return;setLoading(true);setError("");
    try {await contactsApi.addTaxId(detail.item.id,{type:taxType,countryCode:taxCountry,identifier:tax识别号码});setTax识别号码("");await refreshDetail();}
    catch(e){setError(e instanceof Error?e.message:"Unable to add tax ID.");}
    finally{setLoading(false);}
  }

  async function saveProfiles() {
    if(!detail)return;setLoading(true);setError("");
    try {
      if(detail.item.roles.includes("customer"))await contactsApi.saveCustomerProfile(detail.item.id,{customerCategory,customerSegment,marketRegion:customerRegion,salesChannel,paymentTerms:customerTerms,creditLimitMinor:customerCreditLimit?Math.round(Number(customerCreditLimit)*100):null,incotermsCode:customer贸易术语,incotermsLocation:customer贸易术语Location,preferredShippingMethod:customerShipping,customerSince,leadSource:customerLeadSource});
      if(detail.item.roles.includes("supplier"))await contactsApi.saveSupplierProfile(detail.item.id,{supplierCategory,supplierReference,paymentTerms:supplierTerms,incotermsCode:supplier贸易术语,incotermsLocation:supplier贸易术语Location,leadTimeDays:supplierLeadTime?Number(supplierLeadTime):null,minimumOrderQuantity:supplierMoq,qualityCertifications:supplierCertifications.split(",").map(v=>v.trim()).filter(Boolean),status:supplierStatus});
      await refreshDetail();
    } catch(e) {setError(e instanceof Error?e.message:"Unable to save business profiles.");}
    finally {setLoading(false);}
  }
  async function confirm删除() {
    if(!detail||!pending删除)return;
    setLoading(true);setError("");
    try {
      const {type,id}=pending删除;
      if(type==="person")await contactsApi.deletePerson(id);
      if(type==="address")await contactsApi.deleteAddress(id);
      if(type==="tax")await contactsApi.deleteTaxId(id);
      if(type==="bank")await contactsApi.delete银行名称Account(id);
      if(type==="document")await contactsApi.deleteDocument(detail.item.id,id);
      setPending删除(null);await refreshDetail();
    } catch(e) {setError(e instanceof Error?e.message:"Unable to delete record.");}
    finally {setLoading(false);}
  }
  function deleteAction(type:"person"|"address"|"tax"|"bank"|"document",id:string) {
    if(pending删除?.type===type&&pending删除.id===id)void confirm删除();
    else setPending删除({type,id});
  }
  async function uploadDocument() {
    if(!detail||!docFile)return;setLoading(true);setError("");
    try {await contactsApi.uploadDocument(detail.item.id,docFile);setDocFile(null);await refreshDetail();}
    catch(e){setError(e instanceof Error?e.message:"Unable to upload document.");}
    finally{setLoading(false);}
  }
  async function add银行名称() {
    if(!detail)return;
    setLoading(true);setError("");
    try {
      await contactsApi.add银行名称Account(detail.item.id,{bankName,bankCountry,accountHolder:bankHolder,accountNumber:bankNumber,iban:bankIban,swiftBic:bankSwift,currencyCode:bank币种});
      set银行名称Number("");set银行名称Iban("");await refreshDetail();
    } catch(e) { setError(e instanceof Error?e.message:"Unable to add bank account."); }
    finally { setLoading(false); }
  }


  if(authenticated===null)return <VStack gap={2}><Text>Checking secure session…</Text></VStack>;
  if(!authenticated)return (
    <VStack gap={3}>
      <Heading level={1}>Sign in to theoi</Heading>
      <Text>This private workspace requires your access password.</Text>
      <TextInput label="Access password" type="password" value={loginPassword} onChange={setLoginPassword} onEnter={()=>void login()} />
      {loginError?<Text>{loginError}</Text>:null}
      <Button label={loading?"Signing in…":"Sign in"} onClick={()=>void login()} isDisabled={loading||!loginPassword} />
    </VStack>
  );

  const form=(
    <VStack gap={4} padding={4}>
      <TabList value={formTab} onChange={setFormTab} overflow="auto">
        <Tab value="basic" label="基本资料"/>
        <Tab value="registration" label="注册与识别"/>
        <Tab value="communication" label="主要联系方式"/>
        <Tab value="notes" label="备注"/>
      </TabList>
      {formTab==="basic"?<VStack gap={3}>
        <Heading level={2}>主体基本资料</Heading>
        <HStack gap={3}><Selector label="主体类型" options={[{value:"company",label:"企业"},{value:"individual",label:"个人"}]} value={partnerType} onChange={setPartnerType}/><MultiSelector label="业务角色（可多选）" options={[{value:"customer",label:"客户"},{value:"supplier",label:"供应商"},{value:"agent",label:"代理商"},{value:"distributor",label:"经销商"},{value:"other",label:"其他"}]} value={roles} onChange={setRoles} hasSearch triggerDisplay="badges" maxBadges={4}/></HStack>
        <HStack gap={3}><TextInput label="法定名称" value={legalName} onChange={setLegalName} isRequired/><TextInput label="贸易名称" value={tradingName} onChange={setTradingName}/></HStack>
        <TextInput label="显示名称" value={displayName} onChange={setDisplayName}/>
        <TextInput label="搜索关键词" value={searchKeywords} onChange={setSearchKeywords} placeholder="多个关键词用逗号分隔"/>
        <HStack gap={3}><Selector label="主体状态" options={[{value:"active",label:"启用"},{value:"inactive",label:"停用"},{value:"blocked",label:"冻结"}]} value={businessStatus} onChange={setBusinessStatus}/><Selector label="默认币种" options={currencyOptions} value={currency} onChange={set币种}/><Selector label="首选语言" options={languageOptions} value={language} onChange={set语言}/></HStack>
        <TextInput label="所属行业" value={industry} onChange={set所属行业}/>
        <TextInput label="官方网站" type="url" value={website} onChange={set官方网站} placeholder="https://"/>
      </VStack>:null}
      {formTab==="registration"?<VStack gap={3}>
        <Heading level={2}>注册与企业识别信息</Heading>
        <HStack gap={3}><Selector label="注册国家/地区" options={countryOptions} value={country} onChange={setCountry} placeholder="请选择国家或地区"/><TextInput label="注册编号" value={registrationNumber} onChange={setRegistrationNumber}/></HStack>
        <HStack gap={3}><TextInput label="DUNS 编码 编码" value={dunsNumber} onChange={setDunsNumber}/><TextInput label="LEI 编码 编码" value={lei} onChange={setLei}/></HStack>
        <Text>税号、增值税号 及其他税务登记可在创建主体后进入「基本资料」页签维护，支持多条记录。</Text>
      </VStack>:null}
      {formTab==="communication"?<VStack gap={3}>
        <Heading level={2}>主体主要联系方式</Heading>
        <HStack gap={3}><TextInput label="主要邮箱" type="email" value={email} onChange={set邮箱}/><TextInput label="主要电话" type="tel" value={phone} onChange={set电话}/></HStack>
        <Text>联系人可以在主体创建后添加多位，并分别维护部门、职位、职责、邮箱、电话及首选联系方式。</Text>
      </VStack>:null}
      {formTab==="notes"?<VStack gap={3}><Heading level={2}>内部备注</Heading><TextInput label="内部备注" value={notes} onChange={set否tes}/></VStack>:null}
      <HStack gap={2}><Button label={loading?"保存中…":view==="create"?"创建主体":"保存修改"} onClick={()=>void savePartner()} isDisabled={loading||!legalName.trim()||roles.length===0}/><Button label="取消" variant="secondary" onClick={()=>{setView(view==="create"?"list":"detail");setEditing(false);}}/></HStack>
    </VStack>
  );

  if(view==="create"||editing)return <VStack gap={4}>
    <HStack align="center" justify="between"><Heading level={1}>{view==="create"?"New business partner":"Edit business partner"}</Heading><Button label="Back" variant="secondary" onClick={()=>{setView(view==="create"?"list":"detail");setEditing(false);}} /></HStack>
    {error?<Text>{error}</Text>:null}{form}
  </VStack>;

  if(view==="detail"&&detail) {
    const p=detail.item;
    return <VStack gap={4}>
      <HStack align="center" justify="between">
        <VStack gap={1}>
          <Heading level={1}>{p.displayName}</Heading>
          <HStack align="center" gap={2}>
            <Text>{p.partnerCode}</Text><Badge label={p.partnerType==="company"?"Company":"Individual"} />
            <Badge label={p.businessStatus} />{p.roles.map(r=><Badge key={r} label={r} />)}
          </HStack>
        </VStack>
        <HStack gap={2}><Button label="Edit" onClick={()=>{populateForm(p);setEditing(true);}} /><Button label="Back to contacts" variant="secondary" onClick={()=>setView("list")} /></HStack>
      </HStack>
      <TabList value={detailTab} onChange={v=>setDetailTab(v as DetailTab)} overflow="auto">
        {detailTabs.map(t=><Tab key={t.value} value={t.value} label={t.label} />)}
      </TabList>
      {detailTab==="overview"?<VStack gap={3}>
        <Heading level={2}>往来单位概览</Heading>
        <HStack gap={5}><Field label="法定名称" value={p.legalName}/><Field label="Country" value={p.countryOfRegistration}/><Field label="Default currency" value={p.default币种}/></HStack>
        <HStack gap={5}><Field label="邮箱" value={p.email}/><Field label="电话" value={p.phone}/><Field label="官方网站" value={p.website}/></HStack>
        <HStack gap={5}><Field label="所属行业" value={p.industry}/><Field label="注册编号" value={p.registrationNumber}/><Field label="Preferred language" value={p.preferred语言}/></HStack>
      </VStack>:null}
      {detailTab==="general"?<VStack gap={3}>
        <Heading level={2}>基本资料</Heading>
        <HStack gap={5}><Field label="法定名称" value={p.legalName}/><Field label="贸易名称" value={p.tradingName}/><Field label="显示名称" value={p.displayName}/></HStack>
        <HStack gap={5}><Field label="注册国家/地区" value={p.countryOfRegistration}/><Field label="注册编号" value={p.registrationNumber}/><Field label="DUNS 编码" value={p.dunsNumber}/></HStack>
        <HStack gap={5}><Field label="LEI 编码" value={p.lei}/><Field label="所属行业" value={p.industry}/><Field label="官方网站" value={p.website}/></HStack>
        <HStack gap={5}><Field label="币种" value={p.default币种}/><Field label="语言" value={p.preferred语言}/><Field label="Status" value={p.businessStatus}/></HStack>
        <Heading level={2}>税务登记</Heading>
        <Table data={detail.taxIds} idKey="id" columns={[
          {key:"tax_id_type",header:"Type"},{key:"country_code",header:"Country"},{key:"identifier",header:"识别号码"},{key:"is_primary",header:"主要",renderCell:r=>r.is_primary?"是":"否"},{key:"id",header:"Actions",renderCell:r=><Button label={pending删除?.type==="tax"&&pending删除.id===String(r.id)?"确认删除":"删除"} variant="secondary" onClick={()=>deleteAction("tax",String(r.id))}/>}
        ]}/>
        <HStack gap={2}><Selector label="税务编号类型" options={[{value:"tax",label:"税号"},{value:"vat",label:"增值税号"},{value:"registration",label:"Registration"},{value:"other",label:"其他"}]} value={taxType} onChange={v=>setTaxType(v||"tax")}/><Selector label="国家/地区" options={countryOptions} value={taxCountry} onChange={setTaxCountry}/><TextInput label="识别号码" value={tax识别号码} onChange={setTax识别号码}/><Button label="添加税务编号" onClick={()=>void addTax()} isDisabled={!tax识别号码.trim()}/></HStack>
      </VStack>:null}
      {detailTab==="contacts"?<VStack gap={3}>
        <Heading level={2}>联系人及联系方式</Heading>
        <Table data={detail.people} idKey="id" columns={[
          {key:"first_name",header:"名"},{key:"last_name",header:"姓"},{key:"job_title",header:"职位"},{key:"department",header:"部门"},{key:"responsibility",header:"职责"},{key:"email",header:"邮箱"},{key:"phone",header:"电话"},{key:"contact_status",header:"Status"},{key:"id",header:"Actions",renderCell:r=><HStack gap={1}><Button label="Edit" variant="secondary" onClick={()=>{setEditingPersonId(String(r.id));setPersonFirst(String(r.first_name||""));setPersonMiddle(String(r.middle_name||""));setPersonLast(String(r.last_name||""));setPersonSalutation(String(r.salutation||""));setPersonTitle(String(r.job_title||""));setPersonDepartment(String(r.department||""));setPersonResponsibility(String(r.responsibility||""));setPersonLanguage(String(r.preferred_language||"zh-CN"));setPersonMethod(String(r.preferred_contact_method||"email"));setPersonPrimary(Boolean(r.is_primary));setPersonStatus(String(r.contact_status||"active"));setPersonNotes(String(r.notes||""));setPersonEmail(String(r.email||""));setPersonPhone(String(r.phone||""));}}/><Button label={pending删除?.type==="person"&&pending删除.id===String(r.id)?"确认删除":"删除"} variant="secondary" onClick={()=>deleteAction("person",String(r.id))}/></HStack>}
        ]}/>
        <Heading level={2}>{editingPersonId?"编辑联系人":"新增联系人"}</Heading>
        <HStack gap={2}><TextInput label="称谓" value={personSalutation} onChange={setPersonSalutation}/><TextInput label="名" value={personFirst} onChange={setPersonFirst}/><TextInput label="中间名" value={personMiddle} onChange={setPersonMiddle}/><TextInput label="姓" value={personLast} onChange={setPersonLast}/></HStack>
        <HStack gap={2}><TextInput label="职位" value={personTitle} onChange={setPersonTitle}/><TextInput label="部门" value={personDepartment} onChange={setPersonDepartment}/><TextInput label="职责" value={personResponsibility} onChange={setPersonResponsibility}/></HStack>
        <HStack gap={2}><TextInput label="邮箱" type="email" value={personEmail} onChange={setPersonEmail}/><TextInput label="电话" type="tel" value={personPhone} onChange={setPersonPhone}/></HStack>
        <HStack gap={2}><Selector label="首选语言" options={languageOptions} value={personLanguage} onChange={setPersonLanguage}/><Selector label="首选联系方式" options={[{value:"email",label:"邮箱"},{value:"phone",label:"电话"},{value:"whatsapp",label:"WhatsApp"}]} value={personMethod} onChange={setPersonMethod}/><Selector label="联系人状态" options={[{value:"active",label:"启用"},{value:"inactive",label:"停用"}]} value={personStatus} onChange={setPersonStatus}/></HStack>
        <HStack gap={2}><Selector label="主要联系人" options={[{value:"false",label:"否"},{value:"true",label:"是"}]} value={personPrimary?"true":"false"} onChange={v=>setPersonPrimary(v==="true")}/><TextInput label="备注" value={personNotes} onChange={setPersonNotes}/><Button label={editingPersonId?"保存联系人":"添加联系人"} onClick={()=>void addPerson()} isDisabled={!personFirst.trim()||!personLast.trim()}/></HStack>
      </VStack>:null}
      {detailTab==="addresses"?<VStack gap={3}>
        <Heading level={2}>地址信息</Heading>
        <Table data={detail.addresses} idKey="id" columns={[
          {key:"address_name",header:"Address"},{key:"purposes",header:"地址用途"},{key:"street_address",header:"Street"},{key:"city",header:"City"},{key:"country_code",header:"Country"},{key:"postal_code",header:"邮政编码"},{key:"id",header:"Actions",renderCell:r=><Button label={pending删除?.type==="address"&&pending删除.id===String(r.id)?"确认删除":"删除"} variant="secondary" onClick={()=>deleteAction("address",String(r.id))}/>}
        ]}/>
        <Heading level={2}>添加地址</Heading>
        <HStack gap={2}><TextInput label="地址名称" value={addressName} onChange={setAddressName}/><Selector label="地址用途" options={[{value:"registered",label:"Registered"},{value:"office",label:"Office"},{value:"billing",label:"Billing"},{value:"shipping",label:"Shipping"},{value:"warehouse",label:"Warehouse"},{value:"other",label:"其他"}]} value={address地址用途} onChange={v=>setAddress地址用途(v||"office")}/></HStack>
        <HStack gap={2}><TextInput label="街道地址" value={addressStreet} onChange={setAddressStreet}/><TextInput label="City" value={addressCity} onChange={setAddressCity}/></HStack>
        <HStack gap={2}><TextInput label="国家/地区" value={addressCountry} onChange={v=>setAddressCountry(v.toUpperCase())}/><TextInput label="邮政编码" value={addressPostal} onChange={setAddressPostal}/><Button label="添加地址" onClick={()=>void addAddress()} isDisabled={!addressCountry.trim()||!addressStreet.trim()}/></HStack>
      </VStack>:null}
      {detailTab==="business"?<VStack gap={3}>
        <Heading level={2}>业务关系</Heading>
        {p.roles.includes("customer")?<VStack gap={2}><Heading level={3}>客户资料</Heading>
          <HStack gap={2}><TextInput label="客户类别" value={customerCategory} onChange={setCustomerCategory}/><TextInput label="客户细分" value={customerSegment} onChange={setCustomerSegment}/></HStack>
          <HStack gap={2}><Selector label="销售渠道" options={[{value:"direct",label:"Direct"},{value:"distributor",label:"Distributor"},{value:"online",label:"Online"},{value:"other",label:"其他"}]} value={salesChannel} onChange={v=>setSalesChannel(v||"direct")}/><TextInput label="付款条件" value={customerTerms} onChange={setCustomerTerms}/></HStack>
          <HStack gap={2}><TextInput label="贸易术语" value={customer贸易术语} onChange={setCustomer贸易术语}/><TextInput label="贸易术语 location" value={customer贸易术语Location} onChange={setCustomer贸易术语Location}/></HStack>
        </VStack>:null}
        {p.roles.includes("supplier")?<VStack gap={2}><Heading level={3}>供应商资料</Heading>
          <HStack gap={2}><TextInput label="供应商类别" value={supplierCategory} onChange={setSupplierCategory}/><TextInput label="供应商参考编号" value={supplierReference} onChange={setSupplierReference}/></HStack>
          <HStack gap={2}><TextInput label="付款条件" value={supplierTerms} onChange={setSupplierTerms}/><TextInput label="交货周期（天）" value={supplierLeadTime} onChange={setSupplierLeadTime}/><TextInput label="最小起订量" value={supplierMoq} onChange={setSupplierMoq}/></HStack>
        </VStack>:null}
        <Button label={loading?"Saving…":"保存业务资料"} onClick={()=>void saveProfiles()} isDisabled={loading}/>
        <Text>Role-specific transaction terms are maintained by Sales and Purchasing. 联系人 stores default master data only.</Text>
      </VStack>:null}
      {detailTab==="financial"?<VStack gap={3}>
        <Heading level={2}>财务信息</Heading>
        <HStack gap={5}><Field label="Default currency" value={p.default币种}/><Field label="Customer payment terms" value={detail.customerProfile?.payment_terms}/><Field label="Supplier payment terms" value={detail.supplierProfile?.payment_terms}/></HStack>
        <Heading level={2}>银行账户</Heading>
        <Table data={detail.bankAccounts} idKey="id" columns={[
          {key:"bank_name",header:"银行名称"},{key:"bank_country",header:"Country"},{key:"account_holder",header:"账户持有人"},
          {key:"account_number_last4",header:"账号末四位",renderCell:r=>r.account_number_last4?`•••• ${r.account_number_last4}`:"—"},
          {key:"iban_last4",header:"IBAN 末四位",renderCell:r=>r.iban_last4?`•••• ${r.iban_last4}`:"—"},
          {key:"swift_bic",header:"SWIFT/BIC"},{key:"currency_code",header:"币种"},{key:"id",header:"Actions",renderCell:r=><Button label={pending删除?.type==="bank"&&pending删除.id===String(r.id)?"确认删除":"删除"} variant="secondary" onClick={()=>deleteAction("bank",String(r.id))}/>}
        ]}/>
        <Heading level={3}>Add bank account</Heading>
        <Text>Account and IBAN values are encrypted before they are stored. Only masked endings are returned.</Text>
        <HStack gap={2}><TextInput label="银行名称" value={bankName} onChange={set银行名称Name}/><TextInput label="银行所在国家/地区" value={bankCountry} onChange={set银行名称Country}/><TextInput label="账户持有人" value={bankHolder} onChange={set银行名称Holder}/></HStack>
        <HStack gap={2}><TextInput label="银行账号" type="password" value={bankNumber} onChange={set银行名称Number}/><TextInput label="IBAN" type="password" value={bankIban} onChange={set银行名称Iban}/></HStack>
        <HStack gap={2}><TextInput label="SWIFT/BIC" value={bankSwift} onChange={set银行名称Swift}/><TextInput label="账户币种" value={bank币种} onChange={v=>set银行名称币种(v.toUpperCase())}/><Button label="Add bank account" onClick={()=>void add银行名称()} isDisabled={!bankName.trim()||!bankCountry.trim()||!bankHolder.trim()||(!bankNumber.trim()&&!bankIban.trim())}/></HStack>
      </VStack>:null}
      {detailTab==="documents"?<VStack gap={2}><Heading level={2}>文件</Heading><Table data={detail.documents} idKey="id" columns={[{key:"file_name",header:"文件名称",renderCell:doc=><a href={`/api/contacts/${p.id}/documents/${String(doc.id)}`}>{String(doc.file_name)}</a>},{key:"category",header:"Category"},{key:"content_type",header:"文件类型"},{key:"file_size",header:"Size (bytes)"},{key:"uploaded_at",header:"上传时间"},{key:"id",header:"Actions",renderCell:r=><Button label={pending删除?.type==="document"&&pending删除.id===String(r.id)?"确认删除":"删除"} variant="secondary" onClick={()=>deleteAction("document",String(r.id))}/>}]}/>{detail.documents.length===0?<Text>否 documents have been linked to this business partner.</Text>:null}<FileInput label="Upload a document" value={docFile} onChange={file=>setDocFile(file instanceof File?file:null)} mode="dropzone" maxSize={10485760} accept=".pdf,.png,.jpg,.jpeg,.doc,.docx,.xls,.xlsx"/><Button label={loading?"Uploading…":"上传文件"} onClick={()=>void uploadDocument()} isDisabled={!docFile||loading}/><Text>Maximum file size: 10 MB.</Text></VStack>:null}
      {detailTab==="notes"?<VStack gap={2}><Heading level={2}>内部备注</Heading><Text>{valueText(p.notes)}</Text><Button label="Edit notes and general information" onClick={()=>{populateForm(p);setEditing(true);}}/></VStack>:null}
      {pending删除?<Button label="Cancel pending deletion" variant="secondary" onClick={()=>setPending删除(null)}/>:null}
      {error?<Text>{error}</Text>:null}
    </VStack>;
  }
  return <VStack gap={4}>
    <HStack align="center" justify="between">
      <VStack gap={1}><Heading level={1}>联系人</Heading><Text>Manage customers, suppliers, and business partner master data.</Text></VStack>
      <HStack gap={2}><Button label="Sign out" variant="secondary" onClick={()=>void logout()}/><Button label="New business partner" onClick={()=>{resetForm();setView("create");setError("");}}/></HStack>
    </HStack>
    {error?<Text>{error}</Text>:null}
    <HStack gap={3} align="end">
      <TextInput label="Search business partners" value={query} onChange={setQuery} placeholder="Name, code, or registration number"/>
      <Selector label="Business role" options={[{value:"",label:"All roles"},...roleOptions]} value={role} onChange={v=>setRole(v||"")}/>
      <Selector label="Status" options={statusOptions} value={status} onChange={v=>setStatus(v||"")}/>
    </HStack>
    <HStack align="center" justify="between"><Heading level={2}>Business partners</Heading><Text>{loading?"Loading…":`${items.length} records`}</Text></HStack>
    <Table data={items as unknown as Array<Record<string, unknown>>} idKey="id" hasHover columns={[
      {key:"displayName",header:"Business partner",renderCell:row=>{const item=row as unknown as BusinessPartnerListItem;return <Button label={item.displayName} variant="secondary" onClick={()=>void openPartner(item)}/>;}},
      {key:"partnerCode",header:"Partner code"},{key:"roles",header:"Roles",renderCell:row=>(row as unknown as BusinessPartnerListItem).roles.join(", ")},
      {key:"countryOfRegistration",header:"Country"},{key:"businessStatus",header:"Status",renderCell:row=><Badge label={(row as unknown as BusinessPartnerListItem).businessStatus}/>},
      {key:"email",header:"主要 email"}
    ]}/>
    {!loading&&items.length===0?<VStack gap={2}><Text>否 business partners found.</Text><Button label="Create your first business partner" onClick={()=>{resetForm();setView("create");}}/></VStack>:null}
  </VStack>;
}
