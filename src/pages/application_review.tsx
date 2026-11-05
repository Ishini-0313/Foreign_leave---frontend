import axios from "axios";
import { ChevronsRight, ClipboardPenLine, FileStack, FileText, FileUser, FolderUp, MessageSquareMore, TrendingUp } from "lucide-react";
import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Navbar from "../components/navbar";
import Footer from "../components/footer";
import Topbar from "../components/topbar";
import { useLeaveCategory } from "../context/LeaveCategoryContext";
const API_URL = import.meta.env.VITE_API_URL;

function ChevronRight() {
  return (
    <svg width="5" height="7" viewBox="0 0 5 7" fill="none">
      <path d="M2.68333 3.5L0 0.816667L0.816667 0L4.31667 3.5L0.816667 7L0 6.18333L2.68333 3.5Z" fill="#44474E" />
    </svg>
  );
}

export default function ApplicationReview() {
  const [user, setUser] = useState<any>(null);
  const {id} = useParams();
  const navigate = useNavigate();
  const [applicationData, setApplicationData]= useState<any>(null);
  const [role, setRole] = useState("");
  const {leaveCategory, setLeaveCategory} = useLeaveCategory();
  const [approvalLetterUrl, setApprovalLetterUrl] = useState<string | null>(null);


  //load user
  useEffect(()=>{
    const storedUser = localStorage.getItem("user");

    console.log("Stored User:", storedUser);

    if(!storedUser){
      navigate("/");
      return;
    }

    setUser(JSON.parse(storedUser));
  },[]);

  //load application data
  useEffect(() => {
        axios.get(
            `${API_URL}/applications/${id}`,
            {
                headers: {
                    Authorization:
                        `Bearer ${localStorage.getItem("token")}`
                }
            }
        )
        .then((res) => {
            setApplicationData(res.data);
            setLeaveCategory(res.data.application.leave_category);
        })
        .catch((err) => {
            console.log(err);
        });

    }, []);

    useEffect(() => {
        if (applicationData?.application?.status !== "Approved") {
            return;
        }

        const loadApprovalLetter = async () => {
            try {
                const response = await axios.get(
                    `${API_URL}/applications/${id}/approval-letter`,
                    {
                        headers: {
                            Authorization: `Bearer ${localStorage.getItem("token")}`,
                        },
                        responseType: "blob",
                    }
                );

                const pdfBlob = new Blob(
                    [response.data],
                    { type: "application/pdf" }
                );

                const url = URL.createObjectURL(pdfBlob);

                setApprovalLetterUrl(url);

            } catch (error) {
                console.error(
                    "Failed to load approval letter:",
                    error
                );
            }
        };

        loadApprovalLetter();

        return () => {
            if (approvalLetterUrl) {
            URL.revokeObjectURL(approvalLetterUrl);
            }
        };
    }, [applicationData, id]);


  useEffect(()=>{
    if (!user?.role_id) return;
    axios.get(
          `${API_URL}/role-by-id`,
          {
              params: {
                  id: user?.role_id
              }
          }
      )
      .then((res) => {
        console.log("Role Response:", res.data);
        setRole(res.data.role_name);
      })
      .catch((err) => {
          console.log(err);
      });

  },[user]);
  
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Particulars of Available Leave form will be filled only by subject officer(current assinged)
  const canFillOfficeForm = user && applicationData && user.id === applicationData.application.current_assigned_user_id && user.office.id === applicationData.application.office.id && role === "Subject Officer";

  useEffect(()=>{
    console.log("canFillOfficeForm : " + canFillOfficeForm);
    console.log("leave category :" + leaveCategory);
  });

  return (
    <div className="flex h-screen bg-[#FAF9FD] font-[Inter,sans-serif] overflow-hidden relative">
      {/* Mobile sidebar overlay */}
      <Navbar
        user={user}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      {/* Main area */}
      <div className="flex flex-col flex-1 min-w-0 h-full overflow-hidden">
        {/* Top Header */}
        <Topbar
            user={user}
            sidebarOpen={sidebarOpen}
            setSidebarOpen={setSidebarOpen}
          />

        {/* Page content */}
        <main className="flex-1 px-4 sm:px-6 py-6 space-y-8 overflow-y-auto">
          {/* Page header */}
          <div>
            {/* Breadcrumb */}
            <nav className="flex items-center gap-2 mb-3">
              <span className="text-[#44474E] text-xs font-semibold leading-4">Home</span>
              <ChevronRight />
              <span className="text-[#44474E] text-xs font-semibold leading-4">Leave Request</span>
              <ChevronRight />
              <span className="text-[#002046] font-['Noto_Sans_Sinhala'] text-xs font-bold leading-4">{applicationData?.application.application_no}</span>
            </nav>

            <h2 className="text-[#002046] text-2xl sm:text-3xl font-semibold leading-10 tracking-tight mt-1">
                Foreign Leave Application Details
            </h2>
            <div className="flex items-center gap-3 mt-1">
                <div className="text-gray text-sm bg-blue-200 px-3 rounded-xl">
                  {applicationData?.application.status}
                </div>
                <div className="text-gray-500">
                  Submitted on: {new Date(applicationData?.application.created_at).toLocaleDateString()} : {new Date(applicationData?.application.created_at).toLocaleTimeString()}
                </div>
            </div>
            
          </div>

          {/* Form sections */}
          <div className="flex flex-col gap-8  p-8">

            {
                (applicationData?.application?.leave_category == "leave_without_offers" ||
                applicationData?.application?.leave_category == "short_trip" ||
                applicationData?.application?.leave_category == "study" ||
                applicationData?.application?.leave_category == "employment" ||
                applicationData?.application?.leave_category == "study_and_employment" ||
                applicationData?.application?.leave_category == "spouse") && (
                    <>
                        {/* form 16 */}
                        <div className="flex justify-between bg-white p-8 rounded-lg shadow-sm hover:scale-102 text-[#002046]"
                        onClick={()=>{
                            if(applicationData?.application.status === "Approved"){
                                navigate(`/application/${id}/completed-form-16`)
                            }else{
                                navigate(`/application/${id}/form-16`);
                            }
                            }
                        }>
                            <div className="flex gap-2 items-center" 
                                >
                                <FileUser/>
                                <p>16 පරිශිෂ්ඨය</p>
                            </div>
                            <ChevronsRight/>
                        </div>
            
                        {/* form 126 */}
                        <div className="flex justify-between bg-white p-8 rounded-lg shadow-sm hover:scale-102 text-[#002046]"
                            onClick={()=>{
                                if(applicationData?.application.status === "Approved"){
                                    navigate(`/application/${id}/completed-form-126`)
                                }else{
                                    navigate(`/application/${id}/form-126`);
                                }
                            }}>
                            <div className="flex gap-2 items-center">
                                <FileUser/>
                                <p>126 අයදුම්පත්‍රය</p>
                            </div>
                            <ChevronsRight/>
                        </div>
                    </>
                )
            }

            {
                (applicationData?.application?.leave_category == "leave_with_additional_offer") && (
                    <>
                        {/* form 16 */}
                        <div className="flex justify-between bg-white p-8 rounded-lg shadow-sm hover:scale-102 text-[#002046]"
                        onClick={()=>{
                            if(applicationData?.application.status === "Approved"){
                                navigate(`/application/${id}/completed-form-16`)
                            }else{
                                navigate(`/application/${id}/form-16`);
                            }
                            }
                        }>
                            <div className="flex gap-2 items-center" 
                                >
                                <FileUser/>
                                <p>16 පරිශිෂ්ඨය</p>
                            </div>
                            <ChevronsRight/>
                        </div>
            
                        {/* form 126 */}
                        <div className="flex justify-between bg-white p-8 rounded-lg shadow-sm hover:scale-102 text-[#002046]"
                            onClick={()=>{
                                if(applicationData?.application.status === "Approved"){
                                    navigate(`/application/${id}/completed-form-126`)
                                }else{
                                    navigate(`/application/${id}/form-126`);
                                }
                            }}>
                            <div className="flex gap-2 items-center">
                                <FileUser/>
                                <p>126 අයදුම්පත්‍රය</p>
                            </div>
                            <ChevronsRight/>
                        </div>

                        {/* Additional Offer Form */}
                        <div className="flex justify-between bg-white p-8 rounded-lg shadow-sm hover:scale-102 text-[#002046]"
                            onClick={()=> navigate(`/application/${id}/additional-offer`)}>
                            <div className="flex gap-2 items-center">
                                <FileUser/>
                                <p>අනියම් දීමනාව</p>
                            </div>
                            <ChevronsRight/>
                        </div>
                    </>
                )
            }

            {
                (applicationData?.application?.leave_category == "leave_with_warm_cloths_and_additional_offer") && (
                    <>
                        {/* form 16 */}
                        <div className="flex justify-between bg-white p-8 rounded-lg shadow-sm hover:scale-102 text-[#002046]"
                        onClick={()=>{
                            if(applicationData?.application.status === "Approved"){
                                navigate(`/application/${id}/completed-form-16`)
                            }else{
                                navigate(`/application/${id}/form-16`);
                            }
                            }
                        }>
                            <div className="flex gap-2 items-center" 
                                >
                                <FileUser/>
                                <p>16 පරිශිෂ්ඨය</p>
                            </div>
                            <ChevronsRight/>
                        </div>
            
                        {/* form 126 */}
                        <div className="flex justify-between bg-white p-8 rounded-lg shadow-sm hover:scale-102 text-[#002046]"
                            onClick={()=>{
                                if(applicationData?.application.status === "Approved"){
                                    navigate(`/application/${id}/completed-form-126`)
                                }else{
                                    navigate(`/application/${id}/form-126`);
                                }
                            }}>
                            <div className="flex gap-2 items-center">
                                <FileUser/>
                                <p>126 අයදුම්පත්‍රය</p>
                            </div>
                            <ChevronsRight/>
                        </div>

                        {/* Additional Offer Form */}
                        <div className="flex justify-between bg-white p-8 rounded-lg shadow-sm hover:scale-102 text-[#002046]"
                            onClick={()=> navigate(`/application/${id}/additional-offer`)}>
                            <div className="flex gap-2 items-center">
                                <FileUser/>
                                <p>අනියම් දීමනාව</p>
                            </div>
                            <ChevronsRight/>
                        </div>

                        {/* Warm Cloths Offer Form */}
                        <div className="flex justify-between bg-white p-8 rounded-lg shadow-sm hover:scale-102 text-[#002046]"
                            onClick={()=>navigate(`/application/${id}/warmcloth-offer`)}>
                            <div className="flex gap-2 items-center">
                                <FileUser/>
                                <p>උණුසුම් ඇදුම් දීමනාව</p>
                            </div>
                            <ChevronsRight/>
                        </div>
                    </>
                )
            }

            {
                (applicationData?.application?.leave_category == "warm_cloths_and_additional_offer_only") && (
                    <>
                        {/* Additional Offer Form */}
                        <div className="flex justify-between bg-white p-8 rounded-lg shadow-sm hover:scale-102 text-[#002046]"
                            onClick={()=> navigate(`/application/${id}/additional-offer`)}
                        >
                            <div className="flex gap-2 items-center">
                                <FileUser/>
                                <p>අනියම් දීමනාව</p>
                            </div>
                            <ChevronsRight/>
                        </div>

                        {/* Warm Cloths Offer Form */}
                        <div className="flex justify-between bg-white p-8 rounded-lg shadow-sm hover:scale-102 text-[#002046]"
                            onClick={()=>{
                                if(applicationData?.application.status === "Approved"){
                                    navigate(`/application/${id}/completed-form-126`)
                                }else{
                                    navigate(`/application/${id}/form-126`);
                                }
                            }}>
                            <div className="flex gap-2 items-center">
                                <FileUser/>
                                <p>උණුසුම් ඇදුම් දීමනාව</p>
                            </div>
                            <ChevronsRight/>
                        </div>
                    </>
                )
            }
            
            {/* uploaded documents */}
            <div className="flex justify-between bg-white p-8 rounded-lg shadow-sm hover:scale-102 text-[#002046]" onClick={()=>navigate(`/application/${id}/documents`)}>
                <div className="flex gap-2 items-center">
                    <FileStack/>
                    <p>උඩුගත කරන ලද ලේඛන (අයදුම්කරු විසින්)</p>
                </div>
                <ChevronsRight/>
            </div>

            {/* fill office form & documents */}
            {
              canFillOfficeForm && (
                <div className="flex flex-col gap-8">
                  <div className="flex justify-between bg-white p-8 rounded-lg shadow-sm hover:scale-102 text-[#002046]" onClick={()=>navigate(`/application/${id}/office-form`)}>
                    <div className="flex gap-2 items-center">
                        <ClipboardPenLine/>
                        <p>ඉතිරි නිවාඩු පිළිබද විස්තරය</p>
                    </div>
                    <ChevronsRight/>
                  </div>
                  <div className="flex justify-between bg-white p-8 rounded-lg shadow-sm hover:scale-102 text-[#002046]" onClick={()=>navigate(`/application/${id}/office-documents`)}>
                    <div className="flex gap-2 items-center">
                        <FolderUp/>
                        <p>අවශ්‍ය ලේඛන උඩුගත කරන්න</p>
                    </div>
                    <ChevronsRight/>
                  </div>
                </div>
              )
            }
            

            {/* tracking */}
            <div className="flex justify-between bg-white p-8 rounded-lg shadow-sm hover:scale-102 text-[#002046]" onClick={()=>navigate(`/application/${id}/tracking`)}>
                <div className="flex gap-2 items-center">
                    <TrendingUp/>
                    <p>අයදුම්පත කොතැනද?</p>
                </div>
                <ChevronsRight/>
            </div>

            {/* add comment */}
            <div className="flex justify-between bg-white p-8 rounded-lg shadow-sm hover:scale-102 text-[#002046]" onClick={()=>navigate(`/application/${id}/add-comment`)}>
                <div className="flex gap-2 items-center">
                    <MessageSquareMore/>
                    <p>ඉදිරියට</p>
                </div>
                <ChevronsRight/>
            </div>

            {/* approval letter */}
           {applicationData?.application?.status === "Approved" &&
                approvalLetterUrl && (
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                        {/* Header */}
                        <div className="flex items-center justify-between px-6 py-4 border-b">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                                    <FileText className="text-green-600" size={22} />
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-[#002046]">Approval Letter</h3>
                                    <p className="text-sm text-gray-500">Official approval letter</p>
                                </div>
                            </div>

                            <a
                                href={approvalLetterUrl}
                                download={`Approval_Letter_${applicationData.application.application_no}.pdf`}
                                className="px-4 py-2 bg-[#002046] text-white rounded-md font-semibold hover:bg-[#001530] transition"
                            >
                                Download PDF
                            </a>
                        </div>

                        {/* PDF */}
                        <div className="w-full h-175 bg-gray-100">
                            <iframe
                                src={approvalLetterUrl}
                                title="Approval Letter"
                                className="w-full h-full border-0"
                            />

                        </div>
                    </div>
                )
           }
            
          </div>

          {/* Footer */}
        <Footer/>
        </main>
      </div>
    </div>
  );
}
