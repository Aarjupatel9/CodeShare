import { handleRejectResponse } from './systemService'
import { getBackendUrl } from '../hooks/useConfig'
import { parseApiResponse, formatFetchError } from '../utils/parseApiResponse'

const getBackendURL = () => getBackendUrl()

class UserService {

  getData(slug, time, flag, user) {
    var requestPayload = { slug: slug, flag: flag }
    requestPayload.userId = user ? user._id : null
    if (time) {
      requestPayload.time = time
    }

    return new Promise(function (resolve, reject) {
      const fetchPostOptions = {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json;charset=UTF-8',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Method': 'GET,POST,PUT,DELETE,OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type,Authorization',
        },
        body: JSON.stringify(requestPayload),
      }
      if (!user) {
        fetch(getBackendURL() + '/api/data/getData', fetchPostOptions)
          .then((response) => parseApiResponse(response))
          .then((res) => {
            if (res) {
              resolve(res)
            } else {
              reject(res.message)
            }
          })
          .catch((e) => {
            console.error('error : ', e)
            reject(formatFetchError(e))
          })
      } else {
        fetch(getBackendURL() + '/api/data/p/getData', fetchPostOptions)
          .then((response) => parseApiResponse(response))
          .then((res) => {
            if (!res.success) {
              handleRejectResponse(res.message)
            }
            if (res) {
              resolve(res)
            } else {
              reject(res.message)
            }
          })
          .catch((e) => {
            const msg = formatFetchError(e)
            console.error('error : ', e)
            handleRejectResponse(msg)
            reject(msg)
          })
      }
    })
  }

  saveData(data) {
    return new Promise(function (resolve, reject) {
      const fetchPostOptions = {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json;charset=UTF-8',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Method': 'GET,POST,PUT,DELETE,OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type,Authorization',
        },
        body: JSON.stringify(data),
      }
      if (!data.owner) {
        fetch(getBackendURL() + '/api/data/saveData/', fetchPostOptions)
          .then((response) => parseApiResponse(response))
          .then((res) => {
            if (res.success) {
              resolve(res)
            } else {
              reject(res.message)
            }
          })
          .catch((e) => {
            console.error('error : ', e)
            reject(formatFetchError(e))
          })
      } else {
        fetch(getBackendURL() + '/api/data/p/saveData/', fetchPostOptions)
          .then((response) => parseApiResponse(response))
          .then((res) => {
            if (res.success) {
              resolve(res)
            } else {
              handleRejectResponse(res.message)
              reject(res.message)
            }
          })
          .catch((e) => {
            const msg = formatFetchError(e)
            console.error('error : ', e)
            handleRejectResponse(msg)
            reject(msg)
          })
      }
    })
  }

  // NOTE: File management methods (saveFile, removeFile) have been removed
  // Files are now independent from documents - use fileApi.uploadFile() and fileApi.deleteFile() from fileApi.js

  removePage(data) {
    return new Promise(function (resolve, reject) {
      const fetchPostOptions = {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json;charset=UTF-8',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Method': 'GET,POST,PUT,DELETE,OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type,Authorization',
        },
        body: JSON.stringify(data),
      }

      fetch(getBackendURL() + '/api/data/p/removePage', fetchPostOptions)
        .then((response) => parseApiResponse(response))
        .then((res) => {
          if (res.success) {
            resolve(res)
          } else {
            handleRejectResponse(res.message)
            reject(res.message)
          }
        })
        .catch((e) => {
          const msg = formatFetchError(e)
          console.error('error : ', e)
          handleRejectResponse(msg)
          reject(msg)
        })
    })
  }

  getUserPreferTheme() {
    const localData = localStorage.getItem('getUserPreferTheme')
    if (localData == null) {
      return 'white'
    }
    return JSON.parse(localData)
  }
}

const UserServiceService = new UserService();

export default UserServiceService;
