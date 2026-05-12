import api from "./axios";

export const pushNotificatioApi=(data)=>{
    return api.post("/api/push/save-subscription",data)
}