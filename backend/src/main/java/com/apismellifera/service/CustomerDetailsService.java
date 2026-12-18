package com.apismellifera.service;


import com.apismellifera.entity.User;
import lombok.extern.slf4j.Slf4j;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.Objects;

@Slf4j
@Service
public class CustomerDetailsService implements UserDetailsService {
    private static final Logger logger = LoggerFactory.getLogger(CustomerDetailsService.class);


    @Autowired
    private UserService userService;

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        User userD = null;

        userD = userService.getUserByUsername(username);
        if (!Objects.isNull(userD)) {
            return new org.springframework.security.core.userdetails.User(userD.getUsername(), userD.getPassword(), userD.getAuthorities());
        } else {
            throw new UsernameNotFoundException("User Not found");
        }

    }

    public UserDetails loadByEmail(String email) throws UsernameNotFoundException {

        User userD = userService.getUserByEmail(email);

        if (!Objects.isNull(userD)) {
            return new org.springframework.security.core.userdetails.User(userD.getUsername(), userD.getPassword(), userD.getAuthorities());
        } else {
            throw new UsernameNotFoundException("User Not found");
        }
    }


    public User getUserDetail() {
        return null;
    }
}
