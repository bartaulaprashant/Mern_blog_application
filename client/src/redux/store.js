import {configureStore, combineReducers} from '@reduxjs/toolkit'
import userReducer from './user/userSlice.js'
import themeReducer from './theme/themeSlice.js'
import {persistReducer} from 'redux-persist'
import storage from 'redux-persist/lib/storage'
import persistStore from 'redux-persist/es/persistStore'
import {createFilter} from 'redux-persist-transform-filter'


//reducers are functions which determines how the changes in the state are made(defining the actions)
const rootReducer=combineReducers({
    user:userReducer,
    theme:themeReducer
})

const filterUser=createFilter('user', ['currentUser']);


//used to create a persisted state
const persistConfig={
    key:'root',
    storage,
    version:1,
    whitelist:['user', 'theme'],
    transforms:[filterUser],
}


//creates a persisted reducer
const persistedReducer=persistReducer(persistConfig, rootReducer)


//create a redux store using configurations and using middleware to disable serializable check(can be converted to json string), by diusabling this feature, we can use objects in the state
export const store=configureStore({
    reducer:persistedReducer,
    middleware:(getDefaultMiddleware)=>getDefaultMiddleware({serializableCheck:false}),
})

//Finally, it exports the store and a persistor, which is used to persist and rehydrate the store's state.
export const persistor=persistStore(store);