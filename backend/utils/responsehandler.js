const response=(res,statuscode,message,data=null)=>{
    if(!res){
        console.error("response object is null");
        return;
    }
    const responseobject={
        status:statuscode<400?"success":"error",
        message,
        data
    }
    return res.status(statuscode).json(responseobject);
}

module.exports = response; 