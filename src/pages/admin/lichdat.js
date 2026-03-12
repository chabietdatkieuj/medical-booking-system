import { useState, useEffect } from 'react'
import ReactPaginate from 'react-paginate';
import {toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { getMethod ,deleteMethod, postMethod} from '../../services/request';
import { formatTime} from '../../services/date';
import { formatMoney} from '../../services/money';
import Swal from 'sweetalert2';
import Select from 'react-select';
import { Button, Card, Col, DatePicker, Input, Pagination, Row, Table } from "antd";


import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";



var url = '';
const { RangePicker } = DatePicker;
const AdminLichDat = ()=>{
    const [items, setItems] = useState([]);
    const [pageCount, setpageCount] = useState(0);
    const [description, setDescription] = useState('');
    const [from, setFrom] = useState('');
    const [to, setTo] = useState('');
    const [details, setDetails] = useState([]);
    const [booking, setBooking] = useState(null);
    const [totalElement, settotalElement] = useState(0);
    const [selectedSpecialty, setselectedSpecialty] = useState([]);
    const [specialty, setSpecialty] = useState([]);

    useEffect(()=>{
        getSpeciality();
        getData();
    }, []);

    const getData= async() =>{
        var search = document.getElementById("search").value
        var sorttype = document.getElementById("sorttype").value
        var column = document.getElementById("column").value
        var paystatus = document.getElementById("paystatus").value
        var limit = document.getElementById("limit").value
        var uls = `/api/booking/admin/all?size=${limit}&sort=${column},${sorttype}&search=${search}`
        if(from != '' && to != ''){
            uls += '&start='+from+'&end='+to
        }
        if(paystatus != ''){
            uls += '&payStatus='+paystatus;
        }
        for(var i=0; i< selectedSpecialty.length; i++){
            uls += `&specialtyId=${selectedSpecialty[i].id}`
        }
        uls += '&page=';
        var response = await getMethod(uls+0);
        var result = await response.json();
        settotalElement(result.totalElements)
        setItems(result.content)
        setpageCount(result.totalPages)
        url = uls;
    };

    const getSpeciality= async() =>{
        var response = await getMethod('/api/specialty/public/find-all-list');
        var result = await response.json();
        setSpecialty(result)
    };


    const handlePageClick = async (data)=>{
        var currentPage = data.selected
        var response = await getMethod(url+currentPage)
        var result = await response.json();
        setItems(result.content)
        setpageCount(result.totalPages)
    }

    function onDateChange(dates, dateStrings){
        setFrom(dateStrings[0])
        setTo(dateStrings[1])
    }

    async function updateStatus(e, id) {
        const response = await postMethod(`/api/booking/admin/update-status?id=${id}&payStatus=${e.value}`)
        var result = await response.json();
        console.log(result)
        if (response.status < 300) {
            toast.success("Cập nhật thành công");
            getData();
        } else {
            toast.error("Thất bại");
        }
    }


    const printBooking = (booking) => {
        const html = `
            <div style="font-family: Arial, sans-serif; padding: 20px;">
                <h2 style="text-align: center;">Hóa Đơn Đặt Lịch Khám</h2>
                <p><strong>Mã đặt lịch:</strong> ${booking.id}</p>
                <p><strong>Họ tên bệnh nhân:</strong> ${booking.fullName || booking.user?.fullname || "—"}</p>
                <p><strong>Ngày sinh:</strong> ${booking.dob || "—"}</p>
                <p><strong>Số điện thoại:</strong> ${booking.phone || "—"}</p>
                <p><strong>Địa chỉ:</strong> ${booking.address || "—"}</p>
                <p><strong>Ngày khám:</strong> ${booking.appointmentDate || "—"}</p>
                <p><strong>Giờ khám:</strong> ${booking.appointmentTime || "—"}</p>
                <p><strong>Bác sĩ:</strong> ${booking.doctor?.fullName || "—"}</p>
                <p><strong>Chuyên khoa:</strong> ${booking.doctor?.specialty?.name || "—"}</p>
                <p><strong>Mô tả bệnh:</strong> ${booking.diseaseDescription || "—"}</p>
                <p><strong>Trạng thái thanh toán:</strong> ${booking.payStatus || "—"}</p>
                <h4>Dịch vụ sử dụng</h4>
                <table border="1" cellspacing="0" cellpadding="6" width="100%">
                    <thead>
                        <tr>
                            <th>Dịch vụ</th>
                            <th>Phòng</th>
                            <th>Giá</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${booking.bookingDetails.map(detail => `
                            <tr>
                                <td>${detail.services?.name || "—"}</td>
                                <td>${detail.services?.room || "—"}</td>
                                <td>${(detail.price || 0).toLocaleString("vi-VN")} đ</td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
                <h4 style="text-align: right;">Tổng tiền: ${booking.tongTien?.toLocaleString("vi-VN") || "0"} đ</h4>
            </div>
        `;

        const printWindow = window.open('', '', 'width=900,height=700');
        printWindow.document.write(`
            <html>
            <head>
                <title>In thông tin đặt lịch</title>
            </head>
            <body onload="window.print(); window.onafterprint = () => window.close();">
                ${html}
            </body>
            </html>
        `);
        printWindow.document.close();
    };



    return (
        <>
            <div class="headerpageadmin p-3 bg-light border">
                <div class="row">
                    <div className='col-sm-4'>
                        <Select
                            onChange={setselectedSpecialty}
                            isMulti
                            options={specialty}
                            value={selectedSpecialty}
                            getOptionLabel={(option) => option.name} 
                            getOptionValue={(option) => option.id}    
                            closeMenuOnSelect={false}
                            placeholder="Chọn chuyên khoa"
                        />
                    </div>
                    <div className='col-sm-2'>
                        <select onChange={()=>getData()} className='form-control pointer' id='paystatus'>
                            <option value=''>--- Tất cả trạng thái ---</option>
                            <option value='DA_THANH_TOAN_KHAM'>Thanh toán khám</option>
                            <option value='DA_THANH_TOAN_DU'>Đã thanh toán đủ</option>
                        </select>
                    </div>
                    <div className='col-sm-2'>
                        <input onKeyUp={()=>getData()} id='search' className='form-control select-container select-containercustom' placeholder="Nhập tìm kiếm" />
                    </div>
                    <div className='col-sm-3'>
                        <RangePicker
                        className='select-containercustom'
                        style={{ height: "38px", padding: "6px 12px", fontSize: "14px", width: "100%" }}
                        format="YYYY-MM-DD"
                        placeholder={["Từ ngày", "Đến ngày"]}
                        onChange={onDateChange}
                    />
                    </div>
                    <div className='col-sm-1'>
                        <button onClick={()=>getData()} className='btn btn-primary form-control'><i class="fa fa-search"></i> </button>
                    </div>
                </div>
            </div>
            <div class="tablediv">
                <div class="headertable headertablecustom">
                    <span class="lbtable">Danh sách lịch khám</span>
                    <div className='divposition'>
                        <strong>Sắp xếp: </strong>
                        <select onChange={()=>getData()} className='selectsort' id='sorttype'>
                            <option value='desc'>Giảm dần</option>
                            <option value='asc'>Tăng dần</option>
                        </select>
                        <select onChange={()=>getData()} className='selectsort' id='column'>
                            <option value='id'>ID</option>
                            <option value='created_date'>Ngày đặt</option>
                            <option value='appointment_date'>Ngày khám</option>
                            <option value='service_fee'>Phí dịch vụ khám</option>
                            <option value='dob'>Ngày sinh</option>
                        </select>
                        <strong>Hiển thị: </strong>
                        <select onChange={()=>getData()} className='selectsort' id='limit'>
                            <option value='10'>10</option>
                            <option value='15'>15</option>
                            <option value='20'>20</option>
                            <option value='30'>30</option>
                            <option value='50'>50</option>
                        </select>
                        <strong>Có: {totalElement} kết quả được tìm thấy</strong>
                    </div>
                </div>
                <div class="divcontenttable divcontenttablecustom">
                    <table class="table table-bordered">
                        <thead>
                           <tr>
                                <th>Id</th>
                                <th>Ngày đặt</th>
                                <th>Giờ khám</th>
                                <th>Bác sỹ</th>
                                <th>Họ tên</th>
                                <th>Số điện thoại</th>
                                <th>Địa chỉ</th>
                                <th>Ngày sinh</th>
                                <th>Mô tả bệnh</th>
                                <th>Tổng tiền<br/>dịch vụ</th>
                                <th>Cập nhật</th>
                                <th>In</th>
                            </tr>
                        </thead>
                        <tbody>
                             {items.map((item=>{
                                    return  <tr>
                                    <td>{item.id}</td>
                                    <td>{item.createdDate}</td>
                                    <td>{item.appointmentDate}<br/>{formatTime(item.startTime)} - {formatTime(item.endTime)}</td>
                                    <td>{item.doctor.fullName}<br/>Chuyên khoa: {item.doctor.specialty.name}</td>
                                    <td>{item.fullName == null ?item.user.fullname:item.fullName}</td>
                                    <td>{item.phone}</td>
                                    <td>{item.address}</td>
                                    <td>{item.dob}</td>
                                    <td>{item.diseaseDescription}</td>
                                    <td>{formatMoney(item.tongTien)}</td>
                                    <td class="sticky-col">
                                        <select onChange={(e)=>updateStatus(e.target, item.id)} className='form-control'>
                                            <option selected={item.payStatus == 'DA_THANH_TOAN_KHAM'} value='DA_THANH_TOAN_KHAM'>Đã thanh toán khám</option>
                                            <option selected={item.payStatus == 'DA_THANH_TOAN_DU'} value='DA_THANH_TOAN_DU'>Đã thanh toán đủ</option>
                                        </select>
                                    </td>
                                    <td>
                                        <button onClick={()=>printBooking(item)} className='delete-btn'><i className='fa fa-print'></i></button>
                                    </td>
                                </tr>
                            }))}
                        </tbody>
                    </table>
                    <ReactPaginate 
                        marginPagesDisplayed={2} 
                        pageCount={pageCount} 
                        onPageChange={handlePageClick}
                        containerClassName={'pagination'} 
                        pageClassName={'page-item'} 
                        pageLinkClassName={'page-link'}
                        previousClassName='page-item'
                        previousLinkClassName='page-link'
                        nextClassName='page-item'
                        nextLinkClassName='page-link'
                        breakClassName='page-item'
                        breakLinkClassName='page-link' 
                        previousLabel='Trang trước'
                        nextLabel='Trang sau'
                        activeClassName='active'/>
                </div>
            </div>
        <div id="print-area" style={{ display: "none" }}></div>
        </>
    );
}

export default AdminLichDat;